import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import Swal from 'sweetalert2';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nial_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('nial_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await api.get('/user');
          if (res.data.success) {
            setUser(res.data.data);
            localStorage.setItem('nial_user', JSON.stringify(res.data.data));
          }
        } catch (err) {
          console.error('Failed to sync user session', err);
          logout(false);
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/login', { email, password });
      if (res.data.success) {
        const { user: userData, token: userToken } = res.data.data;
        setUser(userData);
        setToken(userToken);
        localStorage.setItem('nial_token', userToken);
        localStorage.setItem('nial_user', JSON.stringify(userData));

        Swal.fire({
          icon: 'success',
          title: 'Berhasil Masuk',
          text: `Selamat datang kembali, ${userData.name}!`,
          timer: 2000,
          showConfirmButton: false,
          confirmButtonColor: '#A8B99A',
        });
        return { success: true, user: userData };
      }
    } catch (err) {
      let message = 'Email atau password tidak sesuai.';
      if (err.response?.data?.message) {
        message = err.response.data.message;
      } else if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        message = 'Tidak dapat terhubung ke server backend. Pastikan MySQL aktif, lalu jalankan server Laravel pada http://127.0.0.1:8001 dan coba masuk kembali.';
      }
      Swal.fire({
        icon: 'error',
        title: 'Gagal Masuk',
        text: message,
        confirmButtonColor: '#56351F',
      });
      return { success: false, message };
    }
  };

  const register = async (formData) => {
    try {
      const res = await api.post('/register', formData);
      if (res.data.success) {
        const { user: userData, token: userToken } = res.data.data;
        setUser(userData);
        setToken(userToken);
        localStorage.setItem('nial_token', userToken);
        localStorage.setItem('nial_user', JSON.stringify(userData));

        Swal.fire({
          icon: 'success',
          title: 'Pendaftaran Berhasil',
          text: 'Akun Anda berhasil dibuat. Selamat berbelanja!',
          timer: 2000,
          showConfirmButton: false,
        });
        return { success: true, user: userData };
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Registrasi gagal. Silakan periksa kembali data Anda.';
      Swal.fire({
        icon: 'error',
        title: 'Registrasi Gagal',
        text: message,
        confirmButtonColor: '#56351F',
      });
      return { success: false, message };
    }
  };

  const logout = async (notify = true) => {
    try {
      if (token) {
        await api.post('/logout');
      }
    } catch (err) {
      console.warn('Logout API error:', err);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('nial_token');
      localStorage.removeItem('nial_user');

      if (notify) {
        Swal.fire({
          icon: 'info',
          title: 'Sampai Jumpa',
          text: 'Anda telah berhasil keluar dari akun.',
          timer: 1500,
          showConfirmButton: false,
        });
      }
    }
  };

  const updateUser = (updatedData) => {
    setUser(prev => {
      const updated = { ...prev, ...updatedData };
      localStorage.setItem('nial_user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isCustomer: user?.role === 'customer',
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
