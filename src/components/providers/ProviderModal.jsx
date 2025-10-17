"use client"

import { Modal, Form, Input, message } from "antd"
import { useState, useEffect } from "react"
import { Loader2, CheckCircle, XCircle } from "lucide-react"
import { api } from "../../services/api"

export default function ProviderModal({ open, onOk, onCancel, editingProvider }) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [nameValidation, setNameValidation] = useState({ loading: false, valid: null })

  // Precargar datos al abrir el modal
  useEffect(() => {
    if (open) {
      if (editingProvider) {
        form.setFieldsValue(editingProvider)
        // Validar inmediatamente si es edición
        //validateNameSync(editingProvider.nombre, editingProvider.id)
      } else {
        form.resetFields()
        setNameValidation({ loading: false, valid: null })
      }
    }
  }, [open, editingProvider, form])


  // Validación sincrónica para el estado visual
  const validateNameSync = (nombre, id) => {
    if (!nombre) {
      setNameValidation({ loading: false, valid: null })
      return
    }

    setNameValidation({ loading: true, valid: null })

    api.validateProviderName(nombre, id)
      .then((isUnique) => {
        setNameValidation({ loading: false, valid: isUnique })
      })
      .catch((err) => {
        setNameValidation({ loading: false, valid: false })
        message.error(err.message || "Error al validar el nombre")
      })
  }


  // Validator para Ant Design (DEBE retornar Promise)
  const validateProviderName = async (rule, value) => {
    if (!value || value.trim() === "") {
      setNameValidation({ loading: false, valid: null })
      return Promise.reject("El nombre es requerido")
    }

    // Si es edición y el valor no cambió → permitir
    if (editingProvider && editingProvider.nombre === value) {
      setNameValidation({ loading: false, valid: true })
      return Promise.resolve()
    }

    try {
      const isUnique = await api.validateProviderName(value, editingProvider ? editingProvider.id : null)
      if (isUnique) {
        return Promise.resolve()
      } else {
        return Promise.reject("Este nombre de proveedor ya existe")
      }
    } catch (err) {
      return Promise.reject(err.message || "Error al validar el nombre")
    }
  }

  
  const renderValidationIcon = (validation) => {
    if (validation.loading) {
      return <Loader2 size={16} className="text-blue-500 animate-spin" />
    }
    if (validation.valid === true) {
      return <CheckCircle size={16} className="text-green-500" />
    }
    if (validation.valid === false) {
      return <XCircle size={16} className="text-red-500" />
    }
    return null
  }

  const handleOk = async () => {
    try {
      setLoading(true)
      const values = await form.validateFields()
      await onOk(values)
      form.resetFields()
      setNameValidation({ loading: false, valid: null })
    } catch (err) {
      if (!err.errorFields) {
        message.error(err.message || "Error al guardar")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    setNameValidation({ loading: false, valid: null })
    onCancel()
  }

  return (
    <Modal
      title={editingProvider ? "Editar Proveedor" : "Agregar Proveedor"}
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      okText={editingProvider ? "Actualizar" : "Agregar"}
      cancelText="Cancelar"
      width={600}
      confirmLoading={loading}
      key={editingProvider?.id || 'new'} // 👈 Fuerza reinicio del formulario
    >
      <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
        <Form.Item
          name="nombre"
          label="Nombre"
          rules={[
            { required: true, message: "El nombre es obligatorio" },
            { min: 3, message: "El nombre debe tener al menos 3 caracteres" },
            {
              pattern: /^[a-zA-Z0-9\s\-áéíóúñ]+$/,
              message: "El nombre contiene caracteres inválidos",
            },
            { validator: validateProviderName },
          ]}
          validateDebounce={800}
        >
            <Input
              placeholder="Nombre del proveedor"
              size="large"

              suffix={
                          
            <div className="">
              {renderValidationIcon(nameValidation)}
            </div>
      
              }
            />
        </Form.Item>

        <Form.Item
          name="razonSocial"
          label="Razón Social"
          rules={[
            { required: true, message: "La razón social es obligatoria" },
            { min: 3, message: "La razón social debe tener al menos 3 caracteres" },
          ]}
        >
          <Input placeholder="Razón Social" size="large" />
        </Form.Item>

        <Form.Item
          name="direccion"
          label="Dirección"
          rules={[
            { required: true, message: "La dirección es obligatoria" },
            { min: 5, message: "La dirección debe tener al menos 5 caracteres" },
          ]}
        >
          <Input.TextArea placeholder="Dirección completa" rows={3} size="large" />
        </Form.Item>
      </Form>
    </Modal>
  )
}