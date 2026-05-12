import { useEffect, useState } from 'react';
import { apibaseurl, callApi } from '../lib';
import './TaskManager.css';

const MyTasks = ({ token, uid }) => {
    const [tasks, setTasks] = useState([]);
    const [msg, setMsg] = useState('');

    useEffect(() => {
        loadTasks();
    }, []);

    function loadTasks() {
        callApi('GET', apibaseurl + '/taskservice/tasks', null, null, (res) => {
            if (res.code === 200) {
                // Filter only tasks assigned to this user
                const myTasks = res.tasks.filter(t => t.assignedTo == uid);
                setTasks(myTasks);
            }
        }, token);
    }

    function updateStatus(task, newStatus) {
        const updatedTask = { ...task, status: newStatus };
        callApi('POST', apibaseurl + '/taskservice/save', updatedTask, null, (res) => {
            setMsg("Task status updated.");
            if (res.code === 200) {
                loadTasks();
                setTimeout(() => setMsg(''), 3000);
            }
        }, token);
    }

    return (
        <div className='tm-page'>
            <div className='tm-section'>
                <div className='tm-section-label'>My Assigned Tasks</div>
                {msg && <p className='tm-msg'>{msg}</p>}

                {tasks.length > 0 ? (
                    <table className='tm-table'>
                        <thead>
                            <tr>
                                <th>Task ID</th>
                                <th>Title</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th>Priority</th>
                                <th>Update Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.map(t => (
                                <tr key={t.tid}>
                                    <td>{t.tid}</td>
                                    <td>{t.title}</td>
                                    <td>{t.description}</td>
                                    <td>
                                        <span className={`tm-badge tm-badge-${t.status.replace(' ', '').toLowerCase()}`}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td>{t.dueDate || 'N/A'}</td>
                                    <td>{t.priority || 'N/A'}</td>
                                    <td>
                                        <select 
                                            className='tm-select tm-input-sm'
                                            value={t.status}
                                            onChange={e => updateStatus(t, e.target.value)}
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Completed">Completed</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p className='tm-msg'>You have no assigned tasks.</p>
                )}
            </div>
        </div>
    );
};

export default MyTasks;
