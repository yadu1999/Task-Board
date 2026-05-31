import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from './store/store';
import AppRoutes from './routes/AppRoutes';
import { useGetMeQuery } from './api/authApi';
import { useAppDispatch } from './hooks/useAppDispatch';
import { setUser, clearUser, setLoading } from './store/authSlice';
import { useSocket } from './hooks/useSocket';

const AppInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data, isLoading } = useGetMeQuery();
  const dispatch = useAppDispatch();

  useSocket();

  useEffect(() => {
    if (isLoading) {
      dispatch(setLoading(true));
    } else if (data?.success && data?.data?.user) {
      dispatch(setUser(data.data.user));
    } else {
      dispatch(clearUser());
    }
  }, [data, isLoading, dispatch]);

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppInitializer>
          <AppRoutes />
        </AppInitializer>
      </BrowserRouter>
    </Provider>
  );
};

export default App;
