import { useAppSelector } from './useAppDispatch';
import { User } from '../types';

interface UseAuthReturn {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export function useAuth(): UseAuthReturn {
  const { user, isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  return { user, isAuthenticated, isLoading };
}
