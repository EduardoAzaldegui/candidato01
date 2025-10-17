"use client"

import { Table, Tag, Space, Button, Popconfirm, Input } from "antd"
import { Edit2, Trash2, SearchIcon } from "lucide-react"
import Highlighter from "react-highlight-words"
import { useRef, useState } from "react"

export default function ProvidersTableView({ data, loading, pagination, onTableChange, onEdit, onDelete, onSearch }) {
  const [searchText, setSearchText] = useState("")
  const [searchedColumn, setSearchedColumn] = useState("")
  const searchInput = useRef(null)


  const handleSearch = (selectedKeys, confirm, dataIndex) => {
    confirm()
    setSearchText(selectedKeys[0])
    setSearchedColumn(dataIndex)
  }

  const handleReset = (clearFilters) => {
    clearFilters()
    setSearchText("")
  }

  const getColumnSearchProps = (dataIndex, title) => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
      <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
        <Input
          ref={searchInput}
          placeholder={`Buscar ${title}`}
          value={selectedKeys[0]}
          onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
          onPressEnter={() => {
            handleSearch(selectedKeys, confirm, dataIndex)
            const value = selectedKeys[0] || undefined
            onSearch(value ? { [dataIndex]: value } : {})
          }}
          style={{ marginBottom: 8, display: "block" }}
        />
        <Space>
          <Button
            type="primary"
            onClick={() => {
              handleSearch(selectedKeys, confirm, dataIndex)
              const value = selectedKeys[0] || undefined
              onSearch(value ? { [dataIndex]: value } : {})
            }}
            icon={<SearchIcon />}
            size="small"
            style={{ width: 90 }}
          >
            Buscar
          </Button>
          <Button
            onClick={() => {
              handleReset(clearFilters)
              onSearch({})
            }}
            size="small"
            style={{ width: 90 }}
          >
            Limpiar
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered) => <SearchIcon style={{ color: filtered ? "#667eea" : undefined }} />,
    onFilter: (value, record) => {
      var recordValue = record[dataIndex]
      if (recordValue == null) return false
      return recordValue.toString().toLowerCase().includes(value.toLowerCase())
    },
    onFilterDropdownOpenChange: (visible) => {
      if (visible) {
        setTimeout(() => searchInput.current?.select(), 100)
      }
    },
    render: (text) =>
      searchedColumn === dataIndex ? (
        <Highlighter
          highlightStyle={{ backgroundColor: "#ffc069", padding: 0 }}
          searchWords={[searchText]}
          autoEscape
          textToHighlight={text ? text.toString() : ""}
        />
      ) : (
        text
      ),
  })

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 80,
      sorter: (a, b) => a.id - b.id,
      render: (id) => <Tag color="purple">#{id}</Tag>,
    },
    {
      title: "Nombre",
      dataIndex: "nombre",
      key: "nombre",
      ...getColumnSearchProps("nombre", "nombre"),
      sorter: (a, b) => a.nombre.localeCompare(b.nombre),
    },
    {
      title: "Razón Social",
      dataIndex: "razonSocial",
      key: "razonSocial",
      ...getColumnSearchProps("razonSocial", "razón social"),
      sorter: (a, b) => a.razonSocial.localeCompare(b.razonSocial),
    },
    {
      title: "Dirección",
      dataIndex: "direccion",
      key: "direccion",
      ...getColumnSearchProps("direccion", "dirección"),
    },
    {
      title: "Acciones",
      key: "actions",
      width: 150,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Button type="text" icon={<Edit2 size={16} />} size="small" onClick={() => onEdit(record)} />
          <Popconfirm
            title="¿Eliminar proveedor?"
            description="¿Estás seguro?"
            onConfirm={() => onDelete(record.id)}
            okText="Sí"
            cancelText="No"
          >
            <Button type="text" danger icon={<Trash2 size={16} />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Table
      columns={columns}
      dataSource={data}
      rowKey="id"
      loading={loading}
      pagination={{
        ...pagination,
        showSizeChanger: true,
        showTotal: (total) => `Total ${total} proveedores`,
        pageSizeOptions: ["5", "10", "20", "50"],
      }}
      onChange={onTableChange}
      scroll={{ x: 1000 }}
      bordered
    />
  )
}