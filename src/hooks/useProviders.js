// PATRÓN: Custom Hook – Encapsula lógica de estado y efectos relacionados con proveedores
import { useState, useEffect } from 'react';
import { api } from '../services/api';


export const useProviders = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const fetchProviders = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await api.getProviders(page, pageSize);
      setProviders(res.data);
      setPagination({
        current: page,
        pageSize,
        total: res.total,
      });
    } catch (err) {
      console.error('Error fetching providers:', err);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchProviders();
  }, []);


  const handleTableChange = (pag) => {
    fetchProviders(pag.current, pag.pageSize);
  };


  const handleDelete = async (id) => {
    await api.deleteProvider(id);
    fetchProviders(pagination.current, pagination.pageSize);
  };


  const handleAdd = () => {
    fetchProviders(pagination.current, pagination.pageSize);
  };

  
  return {
    providers,
    loading,
    pagination,
    fetchProviders,
    handleAdd,
    handleDelete,
    handleTableChange,
  };
};