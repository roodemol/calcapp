import { createBrowserRouter, NavLink, Outlet, RouterProvider } from 'react-router'
import Home from './pages/Home'
import AddExpense from './pages/AddExpense'
import ErrorScreen from './pages/ErrorScreen'

function Layout() {
  return (
    <>
      <nav>
        <NavLink to="/">Dashboard</NavLink>
        <NavLink to="/add">Add Expense</NavLink>
      </nav>
      <Outlet />
    </>
  )
}

// Exported so tests can mount the same routes in a createMemoryRouter.
// eslint-disable-next-line react-refresh/only-export-components
export const routes = [
  {
    element: <Layout />,
    errorElement: <ErrorScreen />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/add', element: <AddExpense /> },
    ],
  },
]

const router = createBrowserRouter(routes)

export default function App() {
  return <RouterProvider router={router} />
}
