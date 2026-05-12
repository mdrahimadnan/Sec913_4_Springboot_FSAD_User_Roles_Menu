import { useEffect, useState } from 'react';
import { apibaseurl, callApi } from '../lib';
import './TaskManager.css';

const TaskManager = ({ token }) => {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    
    // Add Task state
    const [newTask, setNewTask] = useState({ title: '', description: '', status: 'Pending', createdDate: new Date().toISOString().split('T')[0] });
    const [taskMsg, setTaskMsg] = useState('');

    // Assign Task state
    const [assignData, setAssignData] = useState({ tid: '', assignedTo: '', dueDate: '', priority: 'Medium' });
    const [assignMsg, setAssignMsg] = useState('');

    // Filters
    const [searchTitle, setSearchTitle] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    
    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const tasksPerPage = 5;

    useEffect(() => {
        loadTasks();
        loadUsers();
    }, []);

    function loadTasks() {
        callApi('GET', apibaseurl + '/taskservice/tasks', null, null, (res) => {
            if (res.code === 200) setTasks(res.tasks);
        }, token);
    }

    function loadUsers() {
        callApi('GET', apibaseurl + '/authservice/users', null, null, (res) => {
            if (res.code === 200) setUsers(res.users);
        }, token);
    }

    function addTask() {
        if (!newTask.title || !newTask.description) return;
        callApi('POST', apibaseurl + '/taskservice/save', newTask, null, (res) => {
            setTaskMsg(res.message);
            if (res.code === 200) {
                setNewTask({ title: '', description: '', status: 'Pending', createdDate: new Date().toISOString().split('T')[0] });
                loadTasks();
                setTimeout(() => setTaskMsg(''), 3000);
            }
        }, token);
    }

    function editTask(task) {
        setNewTask(task);
        window.scrollTo(0, 0);
    }

    function viewTask(task) {
        alert(`Task ID: ${task.tid}\nTitle: ${task.title}\nDescription: ${task.description}\nStatus: ${task.status}\nCreated: ${task.createdDate}\nAssigned To: ${getUserName(task.assignedTo)}\nDue Date: ${task.dueDate || 'N/A'}\nPriority: ${task.priority || 'N/A'}`);
    }

    function deleteTask(id) {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        callApi('DELETE', apibaseurl + '/taskservice/delete?id=' + id, null, null, (res) => {
            setTaskMsg(res.message);
            if (res.code === 200) {
                loadTasks();
                setTimeout(() => setTaskMsg(''), 3000);
            }
        }, token);
    }

    function assignTask() {
        if (!assignData.tid || !assignData.assignedTo || !assignData.dueDate) return;
        
        // Find the task to update
        const taskToUpdate = tasks.find(t => t.tid == assignData.tid);
        if (!taskToUpdate) return;
        
        const updatedTask = {
            ...taskToUpdate,
            assignedTo: parseInt(assignData.assignedTo),
            dueDate: assignData.dueDate,
            priority: assignData.priority
        };

        callApi('POST', apibaseurl + '/taskservice/save', updatedTask, null, (res) => {
            setAssignMsg("Task assigned successfully.");
            if (res.code === 200) {
                setAssignData({ tid: '', assignedTo: '', dueDate: '', priority: 'Medium' });
                loadTasks();
                setTimeout(() => setAssignMsg(''), 3000);
            }
        }, token);
    }
    
    // Filtering and Pagination
    const filteredTasks = tasks.filter(t => {
        const matchTitle = t.title.toLowerCase().includes(searchTitle.toLowerCase());
        const matchStatus = filterStatus ? t.status === filterStatus : true;
        return matchTitle && matchStatus;
    });

    const indexOfLastTask = currentPage * tasksPerPage;
    const indexOfFirstTask = indexOfLastTask - tasksPerPage;
    const currentTasks = filteredTasks.slice(indexOfFirstTask, indexOfLastTask);
    const totalPages = Math.ceil(filteredTasks.length / tasksPerPage);

    function getUserName(id) {
        const u = users.find(user => user.uid == id);
        return u ? u.fullname : 'Unassigned';
    }

    return (
        <div className='tm-page'>
            {/* ── Add Task Section ── */}
            <div className='tm-section'>
                <div className='tm-section-label'>{newTask.tid ? 'Update Task' : 'Add Task'}</div>
                <div className='tm-row'>
                    <input
                        type='text'
                        placeholder='Task ID (Auto)'
                        className='tm-input tm-input-sm'
                        value={newTask.tid || ''}
                        readOnly
                    />
                    <input
                        type='text'
                        placeholder='Task Title'
                        className='tm-input'
                        value={newTask.title}
                        onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                    />
                    <input
                        type='text'
                        placeholder='Task Description'
                        className='tm-input'
                        value={newTask.description}
                        onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                    />
                    <select 
                        className='tm-select'
                        value={newTask.status}
                        onChange={e => setNewTask({ ...newTask, status: e.target.value })}
                    >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>
                    <button className='tm-btn' onClick={addTask}>{newTask.tid ? 'Update' : 'Add Task'}</button>
                    {newTask.tid && (
                        <button className='tm-btn' onClick={() => setNewTask({ title: '', description: '', status: 'Pending', createdDate: new Date().toISOString().split('T')[0] })}>Cancel</button>
                    )}
                </div>
                {taskMsg && <p className='tm-msg'>{taskMsg}</p>}
            </div>

            {/* ── Assign Task Section ── */}
            <div className='tm-section'>
                <div className='tm-section-label'>Assign Task</div>
                <div className='tm-row'>
                    <select 
                        className='tm-select' 
                        value={assignData.tid}
                        onChange={e => setAssignData({ ...assignData, tid: e.target.value })}
                    >
                        <option value=''>— Select Task —</option>
                        {tasks.map(t => (
                            <option key={t.tid} value={t.tid}>{t.title}</option>
                        ))}
                    </select>
                    <select 
                        className='tm-select' 
                        value={assignData.assignedTo}
                        onChange={e => setAssignData({ ...assignData, assignedTo: e.target.value })}
                    >
                        <option value=''>— Select User —</option>
                        {users.map(u => (
                            <option key={u.uid} value={u.uid}>{u.fullname}</option>
                        ))}
                    </select>
                    <input
                        type='date'
                        className='tm-input tm-input-sm'
                        value={assignData.dueDate}
                        onChange={e => setAssignData({ ...assignData, dueDate: e.target.value })}
                    />
                    <select 
                        className='tm-select tm-input-sm' 
                        value={assignData.priority}
                        onChange={e => setAssignData({ ...assignData, priority: e.target.value })}
                    >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>
                    <button className='tm-btn' onClick={assignTask}>Assign Task</button>
                </div>
                {assignMsg && <p className='tm-msg'>{assignMsg}</p>}
            </div>

            {/* ── Task List Section ── */}
            <div className='tm-section'>
                <div className='tm-section-label'>Task List</div>
                <div className='tm-row'>
                    <input
                        type='text'
                        placeholder='Search task by title...'
                        className='tm-input'
                        value={searchTitle}
                        onChange={e => setSearchTitle(e.target.value)}
                    />
                    <select 
                        className='tm-select'
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value)}
                    >
                        <option value="">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>

                {filteredTasks.length > 0 ? (
                    <>
                        <table className='tm-table'>
                            <thead>
                                <tr>
                                    <th>Task ID</th>
                                    <th>Title</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                    <th>Created Date</th>
                                    <th>Assigned To</th>
                                    <th>Due Date</th>
                                    <th>Priority</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentTasks.map(t => (
                                    <tr key={t.tid}>
                                        <td>{t.tid}</td>
                                        <td>{t.title}</td>
                                        <td>{t.description}</td>
                                        <td>
                                            <span className={`tm-badge tm-badge-${t.status.replace(' ', '').toLowerCase()}`}>
                                                {t.status}
                                            </span>
                                        </td>
                                        <td>{t.createdDate}</td>
                                        <td>{getUserName(t.assignedTo)}</td>
                                        <td>{t.dueDate || 'N/A'}</td>
                                        <td>{t.priority || 'N/A'}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button className='tm-btn tm-btn-sm' style={{backgroundColor: 'rgba(33, 150, 243, 0.15)', borderColor: 'rgba(33, 150, 243, 0.4)', color: '#90caf9'}} onClick={() => viewTask(t)}>View</button>
                                                <button className='tm-btn tm-btn-sm' style={{backgroundColor: 'rgba(76, 175, 80, 0.15)', borderColor: 'rgba(76, 175, 80, 0.4)', color: '#a5d6a7'}} onClick={() => editTask(t)}>Edit</button>
                                                <button className='tm-btn tm-btn-sm' onClick={() => deleteTask(t.tid)}>Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        {totalPages > 1 && (
                            <div className='tm-pagination'>
                                <button 
                                    className='tm-btn tm-btn-page' 
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(prev => prev - 1)}
                                >
                                    Prev
                                </button>
                                <span>Page {currentPage} of {totalPages}</span>
                                <button 
                                    className='tm-btn tm-btn-page' 
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage(prev => prev + 1)}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <p className='tm-msg'>No tasks found.</p>
                )}
            </div>
        </div>
    );
};

export default TaskManager;
