import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './services';
const AuthContext = createContext(null);
export function AuthProvider({ children })
 {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/auth/me').then(r => setUser(r.data.user)).catch(() => setUser(null)).finally(() => setLoading(false)); 
}, []);
  const logout = async () => { 
    try { 
      await api.post('/auth/logout'); 
    } finally { setUser(null); 
}
};
  return <AuthContext.Provider value={{ user, setUser, loading, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
