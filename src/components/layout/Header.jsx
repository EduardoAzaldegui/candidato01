import { Layout, Space, Avatar, Dropdown } from "antd"
import { LogOut } from "lucide-react"
import "./Header.css"

const { Header: AntHeader } = Layout

export default function Header({ onLogout }) {
  const menuItems = [
    {
      key: "logout",
      icon: <LogOut size={16} />,
      label: "Cerrar Sesión",
      onClick: onLogout,
    },
  ]

  return (
    <AntHeader className="app-header">
      <div className="header-content">
        <div className="header-left">
          <div className="header-logo-circle">
            <img src={"public/assets/gapsi-logo.png"} alt="Logo" className="header-logo-img" />
          </div>
          <span className="header-title">Gapsi e-Commerce</span>
        </div>

        <div className="header-right">
          <Space size="large">
            <span className="user-name">Candidato 01</span>
            <Dropdown menu={{ items: menuItems }} placement="bottomRight">
              <Avatar
                size="large"
                style={{
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  cursor: "pointer",
                }}
              >
                C
              </Avatar>
            </Dropdown>
          </Space>
        </div>
      </div>
    </AntHeader>
  )
}
