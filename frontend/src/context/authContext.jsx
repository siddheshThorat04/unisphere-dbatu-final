import { createContext, useContext, useState } from "react";

export const AuthContext = createContext();

export const useAuthContext = () => useContext(AuthContext);

const readUser = () => {
    try {
        return JSON.parse(localStorage.getItem("authUser")) || null;
    } catch {
        return null;
    }
};

export const AuthContextProvider = ({ children }) => {
    const [authUser, setauthUser] = useState(readUser());
    return (
        <AuthContext.Provider value={{ authUser, setauthUser }}>
            {children}
        </AuthContext.Provider>
    );
};
