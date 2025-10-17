import axios from 'axios'

// Usa VITE_ si estás en Vite, o REACT_APP_ si estás en CRA
const API_BASE_URL = typeof import.meta !== 'undefined' 
  ? (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080')
  : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080')

var apiClient = axios.create({
  baseURL: API_BASE_URL + '/api/proveedores',
  timeout: 10000
})

apiClient.interceptors.response.use(
  function (response) {
    return response
  },
  function (error) {
    var msg = 'Error en la solicitud'
    if (error.response && error.response.data && error.response.data.details) {
      msg = error.response.data.details
    }
    return Promise.reject(new Error(msg))
  }
)

export var api = {
  getAppInfo: async function () {
    var res = await apiClient.get('/bienvenida')
    return {
      candidateName: res.data.mensaje.replace('Bienvenido ', ''),
      version: res.data.version
    }
  },

  getProviders: async function (page, limit, filters) {
    page = page == null ? 1 : page
    limit = limit == null ? 10 : limit
    filters = filters || {}

    var backendPage = Math.max(0, page - 1)
    var params = {
      page: backendPage,
      size: limit
    }

    for (var key in filters) {
      if (filters.hasOwnProperty(key) && filters[key] != null && filters[key] !== '') {
        params[key] = filters[key]
      }
    }

    var res = await apiClient.get('/', { params: params })

    var content = []
    var total = 0

    if (res && res.data) {
      content = Array.isArray(res.data.content) ? res.data.content : []
      console.log("data api es : ", content);
      total = typeof res.data.totalElements === 'number' ? res.data.totalElements : 0
    }

    return {
      content,
      total: total,
      page: page,
      limit: limit
    }
  },

  addProvider: async function (data) {
    var res = await apiClient.post('/', data)
    return { success: true, id: res.data.id }
  },

  updateProvider: async function (id, data) {
    var res = await apiClient.put('/' + id, data)
    return { success: true }
  },

  deleteProvider: async function (id) {
    await apiClient.delete('/' + id)
    return { success: true }
  },

  validateProviderName: async function (nombre, id) {
  var response = await apiClient.post('/validar-nombre', {
    nombre: nombre,
    id: id || null
  })
  return response.data.esUnico
}
}


