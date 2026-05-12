import React, { useEffect, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar';
import Roles from './Roles';
import TaskManager from './TaskManager';
import Dashboard from './Dashboard';
import MyTasks from './MyTasks';

const COMPONENTS = {
    'Role Manager': Roles,
    'Task Manager': TaskManager,
    'Dashboard': Dashboard,
    'My Task': MyTasks,
};

const Home = () => {
    const [fullname, setFullname] = useState("");
    const [uid, setUid] = useState(null);
    const [isProgress, setIsProgress] = useState(false);
    const [token, setToken] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [activeMenu, setActiveMenu] = useState(null);

    useEffect(() => {
        const t = localStorage.getItem("token");
        if (!t) logout();
        else {
            setToken(t);
            setIsProgress(true);
            callApi("GET", apibaseurl + "/authservice/uinfo", null, null, loadUinfo, t);
        }
    }, []);

    function loadUinfo(res) {
        setIsProgress(false);
        if (res.code != 200) return;
        setFullname(res.fullname);
        setUid(res.uid);
        setMenuList(res.menulist);
    }

    function logout() {
        localStorage.clear();
        window.location.replace("/");
    }

    function renderContent() {
        if (!activeMenu) return <div className='home-content-placeholder'>Select a menu item to get started.</div>;
        const Comp = COMPONENTS[activeMenu];
        if (Comp) return <Comp token={token} uid={uid} />;
        return <div className='home-content-placeholder'>{activeMenu}</div>;
    }

    const bgImages = {
        "Dashboard": "/bg5.jpg",
        "My Task": "/bg6.jpg",
        "Task Manager": "/bg7.jpg",
        "User Manager": "/bg1.jpg",
        "My Profile": "/bg2.jpg",
        "Role Manager": "/bg3.jpg"
    };
    const allBgs = [...new Set(Object.values(bgImages))];
    const currentBg = activeMenu ? (bgImages[activeMenu] || "/bg5.jpg") : "/bg5.jpg";

    return (
        <div className='home'>
            {allBgs.map((bg) => (
                <div 
                    key={bg} 
                    className='home-bg' 
                    style={{ 
                        backgroundImage: `url('${bg}')`,
                        opacity: currentBg === bg ? 1 : 0
                    }}
                ></div>
            ))}
            <div className='home-header'>
                <img src="/logo.png" alt='' />
                <div className='info'>
                    {fullname}
                    <img src="/shutdown.png" alt='' onClick={() => logout()} />
                </div>
            </div>
            <div className='home-workspace'>
                <div className='home-menus'>
                    <ul>
                        {menuList.map((m) => (
                            <li
                                key={m.mid}
                                className={activeMenu === m.menu ? 'active' : ''}
                                onClick={() => setActiveMenu(m.menu)}
                            >
                                <img src={imgurl + m.icon} alt='' />
                                {m.menu}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className='home-content'>
                    {renderContent()}
                </div>
            </div>
            <div className='home-footer'>2500080145 Copyright @ 2026. All rights reserved.</div>

            <ProgressBar isProgress={isProgress} />
        </div>
    );
}

export default Home;
