import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user, logout } = useContext(AuthContext);

  return (
    <>
      <h1>Welcome {user?.name}</h1>
      <button onClick={logout}>Logout</button>
    </>
  );
}
