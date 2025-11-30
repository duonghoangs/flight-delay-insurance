// src/components/NavBar.js
import React from 'react';
import { Menu } from 'antd';
import { Link, withRouter } from 'react-router-dom';
import {
  UserOutlined,
  TeamOutlined,
  RocketOutlined,
  InsuranceOutlined,
  ToolOutlined,
  NotificationOutlined,
} from '@ant-design/icons';

const NavBar = ({ location }) => {
  const selectedKey = (() => {
    if (location.pathname.startsWith('/airlines')) return 'airlines';
    if (location.pathname.startsWith('/flights')) return 'flights';
    if (location.pathname.startsWith('/insurance')) return 'insurance';
    if (location.pathname.startsWith('/admin')) return 'admin';
    if (location.pathname.startsWith('/events')) return 'events';
    return 'accounts';
  })();

  return (
    <header className="navbar-shell">
      <div className="navbar-title">
        <span style={{ opacity: 0.8 }}>Flight</span>
        <span style={{ fontWeight: 700 }}>Surety</span>
        <span style={{ opacity: 0.85, marginLeft: 4 }}>Insurance</span>
        <span
          style={{
            marginLeft: 8,
            fontSize: 11,
            padding: '2px 8px',
            borderRadius: 999,
            border: '1px solid rgba(255,255,255,0.5)',
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
        >
          dApp
        </span>
      </div>

      <Menu
        mode="horizontal"
        selectedKeys={[selectedKey]}
        className="navbar-menu"
      >
        <Menu.Item key="accounts" icon={<UserOutlined />}>
          <Link to="/">Accounts</Link>
        </Menu.Item>
        <Menu.Item key="airlines" icon={<TeamOutlined />}>
          <Link to="/airlines">Airlines</Link>
        </Menu.Item>
        <Menu.Item key="flights" icon={<RocketOutlined />}>
          <Link to="/flights">Flights</Link>
        </Menu.Item>
        <Menu.Item key="insurance" icon={<InsuranceOutlined />}>
          <Link to="/insurance">Insurance</Link>
        </Menu.Item>
        <Menu.Item key="admin" icon={<ToolOutlined />}>
          <Link to="/admin">Admin</Link>
        </Menu.Item>
        <Menu.Item key="events" icon={<NotificationOutlined />}>
          <Link to="/events">Events</Link>
        </Menu.Item>
      </Menu>
    </header>
  );
};

export default withRouter(NavBar);