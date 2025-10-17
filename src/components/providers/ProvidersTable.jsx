"use client"

import { useState, useEffect } from "react"
import { Card, Button, Space, message, Tabs } from "antd"
import { Plus, RotateCcw } from "lucide-react"
import { api } from "../../services/api"
import ProvidersTableView from "./ProvidersTableView"
import ProvidersListView from "./ProvidersListView"
import ProviderModal from "./ProviderModal"
import "./ProvidersTable.css"

export default function ProvidersTable() {

  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })

  const [filters, setFilters] = useState({})
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProvider, setEditingProvider] = useState(null)
  const [viewType, setViewType] = useState("table")


  const fetchProviders = async (page = 1, pageSize = 10, newFilters = filters) => {
    setLoading(true)
    try {
      const res = await api.getProviders(page, pageSize, newFilters)
      setData(res.content)
      setPagination({
        current: page,
        pageSize,
        total: res.total,
      })
    } catch (err) {
      message.error(err.message || "Error al cargar proveedores")
    } finally {
      setLoading(false)
    }
  }


  const handleLoadMore = async () => {
    const nextPage = pagination.current + 1
    setLoading(true)
    try {
      const res = await api.getProviders(nextPage, pagination.pageSize, filters)
      setData((prev) => [...prev, ...res.data])
      setPagination({
        current: nextPage,
        pageSize: pagination.pageSize,
        total: res.total,
      })
    } catch (err) {
      message.error(err.message || "Error al cargar más proveedores")
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (newFilters) => {
    setFilters(newFilters)
    fetchProviders(1, pagination.pageSize, newFilters)
  }


  useEffect(() => {
    fetchProviders()
  }, [])


  const handleAdd = () => {
    setEditingProvider(null)
    setIsModalOpen(true)
  }


  const handleEdit = (provider) => {
    setEditingProvider(provider)
    setIsModalOpen(true)
  }


  const handleDelete = async (id) => {
    try {
      await api.deleteProvider(id)
      message.success("Proveedor eliminado")
      fetchProviders(pagination.current, pagination.pageSize)
    } catch (err) {
      message.error(err.message || "Error al eliminar")
    }
  }

  const handleModalOk = async (values) => {
    try {
      if (editingProvider) {
        await api.updateProvider(editingProvider.id, values)
        message.success("Proveedor actualizado")
      } else {
        await api.addProvider(values)
        message.success("Proveedor agregado")
      }
      setIsModalOpen(false)
      setEditingProvider(null)
      fetchProviders(pagination.current, pagination.pageSize)
    } catch (err) {
      message.error(err.message || "Error al guardar")
    }
  }

  const handleTableChange = (pag) => {
    fetchProviders(pag.current, pag.pageSize)
  }

  const tabItems = [
    {
      key: "table",
      label: "Vista Tabla",
      children: (
        <ProvidersTableView
          data={data}
          loading={loading}
          pagination={pagination}
          onTableChange={handleTableChange}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onSearch={handleSearch}
        />
      ),
    },
    {
      key: "list",
      label: "Vista Lista",
      children: (
        <ProvidersListView
          data={data}
          loading={loading}
          pagination={pagination}
          onTableChange={handleTableChange}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onLoadMore={handleLoadMore}
          onSearch={handleSearch}
        />
      ),
    },
  ]

  return (
    <Card className="providers-card">
      <div className="table-header">
        <h2 className="table-title">Gestión de Proveedores</h2>
        <Space>
          <Button
            icon={<RotateCcw size={16} />}
            onClick={() => fetchProviders(pagination.current, pagination.pageSize)}
          >
            Actualizar
          </Button>
          <Button type="primary" icon={<Plus size={16} />} onClick={handleAdd}>
            Agregar Proveedor
          </Button>
        </Space>
      </div>

      <Tabs activeKey={viewType} onChange={setViewType} items={tabItems} />

      <ProviderModal
        open={isModalOpen}
        onOk={handleModalOk}
        onCancel={() => {
          setIsModalOpen(false)
          setEditingProvider(null)
        }}
        editingProvider={editingProvider}
      />
    </Card>
  )
}