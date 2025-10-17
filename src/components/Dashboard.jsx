import { Layout } from "antd"
import Header from "./layout/Header"
import ProvidersTable from "./providers/ProvidersTable"

const { Content } = Layout

export default function Dashboard({ onLogout }) {
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header onLogout={onLogout} />
      <Content style={{ padding: "24px", background: "#f5f7fa" }}>
        <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
          <ProvidersTable />
        </div>
      </Content>
    </Layout>
  )
}
