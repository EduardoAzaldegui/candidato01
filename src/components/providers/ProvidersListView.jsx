"use client"

import { List, Avatar, Button, Space, Popconfirm, Skeleton, Empty } from "antd"
import { Edit2, Trash2, Building2 } from "lucide-react"
import { useEffect, useRef, useCallback } from "react"
import "./ProvidersListView.css"

export default function ProvidersListView({ data, loading, pagination, onTableChange, onEdit, onDelete, onLoadMore }) {
  const listRef = useRef(null)
  const isLoadingMore = useRef(false)

  const handleScroll = useCallback(() => {
    if (!listRef.current || isLoadingMore.current || loading) return

    const { scrollTop, scrollHeight, clientHeight } = listRef.current
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100

    if (isNearBottom && data.length < pagination.total) {
      isLoadingMore.current = true
      onLoadMore?.()
      setTimeout(() => {
        isLoadingMore.current = false
      }, 500)
    }
  }, [data.length, pagination.total, loading, onLoadMore])

  useEffect(() => {
    const container = listRef.current
    if (container) {
      container.addEventListener("scroll", handleScroll)
      return () => container.removeEventListener("scroll", handleScroll)
    }
  }, [handleScroll])

  if (loading && data.length === 0) {
    return (
      <div className="list-container">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} avatar paragraph={{ rows: 1 }} active style={{ marginBottom: 12 }} />
        ))}
      </div>
    )
  }

  if (data.length === 0) {
    return <Empty description="No hay proveedores" />
  }

  return (
    <div className="list-container" ref={listRef}>
      <List
        dataSource={data}
        renderItem={(item) => (
          <div key={item.id} className="list-item-compact">
            <div className="list-item-content-compact">
              <Avatar
                size={40}
                style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
                icon={<Building2 size={20} />}
              />
              <div className="list-item-info-compact">
                <h4 className="list-item-title-compact">{item.nombre}</h4>
                <p className="list-item-subtitle-compact">{item.razonSocial}</p>
              </div>
              <Space size="small" className="list-item-actions">
                <Button type="text" size="small" icon={<Edit2 size={14} />} onClick={() => onEdit(item)} />
                <Popconfirm
                  title="¿Eliminar?"
                  description="¿Estás seguro?"
                  onConfirm={() => onDelete(item.id)}
                  okText="Sí"
                  cancelText="No"
                >
                  <Button type="text" size="small" danger icon={<Trash2 size={14} />} />
                </Popconfirm>
              </Space>
            </div>
          </div>
        )}
      />
      {loading && data.length > 0 && (
        <div className="list-loading-more">
          <Skeleton avatar paragraph={{ rows: 1 }} active />
        </div>
      )}
      <div className="pagination-info">
        Mostrando {data.length} de {pagination.total} proveedores
      </div>
    </div>
  )
}
