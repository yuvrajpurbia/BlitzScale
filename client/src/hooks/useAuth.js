import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  selectCurrentUser,
  selectIsAuthenticated,
  selectIsAdmin,
  logout as logoutAction
} from '../features/auth/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);

  const logout = () => {
    dispatch(logoutAction());
    navigate('/login');
  };

  return {
    user,
    isAuthenticated,
    isAdmin,
    logout,
  };
};
