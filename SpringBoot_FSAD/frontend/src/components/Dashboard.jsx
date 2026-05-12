import { useEffect, useState } from 'react';
import { apibaseurl, callApi } from '../lib';
import './Dashboard.css';

const Dashboard = ({ token }) => {
    const [stats, setStats] = useState({
        totalTasks: 0,
        pendingTasks: 0,
        completedTasks: 0,
        activeUsers: 0
    });

    useEffect(() => {
        loadData();
    }, []);

    function loadData() {
        // Fetch tasks
        callApi('GET', apibaseurl + '/taskservice/tasks', null, null, (resTasks) => {
            if (resTasks.code === 200) {
                const tasks = resTasks.tasks;
                const total = tasks.length;
                const pending = tasks.filter(t => t.status === 'Pending').length;
                const completed = tasks.filter(t => t.status === 'Completed').length;
                
                // Fetch users
                callApi('GET', apibaseurl + '/authservice/users', null, null, (resUsers) => {
                    let usersCount = 0;
                    if (resUsers.code === 200) {
                        usersCount = resUsers.users.length;
                    }
                    
                    setStats({
                        totalTasks: total,
                        pendingTasks: pending,
                        completedTasks: completed,
                        activeUsers: usersCount
                    });
                }, token);
            }
        }, token);
    }

    return (
        <div className='dash-page'>
            <div className='dash-cards'>
                <div className='dash-card'>
                    <div className='dash-card-title'>Total Tasks</div>
                    <div className='dash-card-value'>{stats.totalTasks}</div>
                    <div className='dash-card-icon'>📋</div>
                </div>
                <div className='dash-card'>
                    <div className='dash-card-title'>Pending Tasks</div>
                    <div className='dash-card-value' style={{ color: '#ffb347' }}>{stats.pendingTasks}</div>
                    <div className='dash-card-icon'>⏳</div>
                </div>
                <div className='dash-card'>
                    <div className='dash-card-title'>Completed Tasks</div>
                    <div className='dash-card-value' style={{ color: '#77dd77' }}>{stats.completedTasks}</div>
                    <div className='dash-card-icon'>✅</div>
                </div>
                <div className='dash-card'>
                    <div className='dash-card-title'>Active Users</div>
                    <div className='dash-card-value' style={{ color: '#aec6cf' }}>{stats.activeUsers}</div>
                    <div className='dash-card-icon'>👥</div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
