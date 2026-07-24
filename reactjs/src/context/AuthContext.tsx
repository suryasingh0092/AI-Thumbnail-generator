import { createContext, useContext, useEffect, useState } from "react";
import type { IUser } from "../assets/assets";
import api from "../configs/api";
import toast from "react-hot-toast";
import axios from "axios";

interface AuthContextProps{
    isLoggedIn:boolean;
    setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
   user:IUser | null;
   setUser: React.Dispatch<React.SetStateAction<IUser | null>>;
    login:(user: {email: string; password:string})=>Promise<void>
    
    signUp:(user: {name:string; email: string; password:string})=>Promise<void>
    logout:()=> Promise<void>;
}


const AuthContext = createContext <AuthContextProps>({
    isLoggedIn:false,
    setIsLoggedIn: (()=>{}) as React.Dispatch<React.SetStateAction<boolean>>,
    user:null,
    setUser: (()=>{}) as React.Dispatch<React.SetStateAction<IUser | null>>,
    login:async ()=> {},
    signUp:async ()=>{},
    logout:async() => {},
})

export const AuthProvider = ({children}: {children: React.ReactNode}) =>{

    const [user , setUser] = useState<IUser | null >(null)
    const [isLoggedIn , setIsLoggedIn] = useState<boolean >(false)
   
    const signUp = async({name,email,password} : {name:string; email:string; 
        password:string})=>{
            try{
                const{data} = await api.post('/api/auth/register',{name,email,password})
                if(data.user){
                    setUser(data.user as IUser)
                    setIsLoggedIn(true)
                }
                toast.success(data.message)
            }
            catch (error) {
    if (axios.isAxiosError(error)) {
        console.log("Status:", error.response?.status);
        console.log("Response:", error.response?.data);
        toast.error(error.response?.data?.message || "Something went wrong");
    } else {
        console.log(error);
    }
}

    }
    
    const login = async({email,password} : {email:string; 
        password:string})=>{
         try{
                const{data} = await api.post('/api/auth/login',{email,password})
                if(data.user){
                    setUser(data.user as IUser)
                    setIsLoggedIn(true)
                }
                toast.success(data.message)
            }
           catch (error) {
    if (axios.isAxiosError(error)) {
        console.log("Status:", error.response?.status);
        console.log("Response:", error.response?.data);
        toast.error(error.response?.data?.message || "Something went wrong");
    } else {
        console.log(error);
    }
}

    }

    
    const logout = async()=>{
         try{
                const{data} = await api.post('/api/auth/logout');
                
                    setUser(null)
                    setIsLoggedIn(false)
                toast.success(data.message)
            }
            catch (error) {
    if (axios.isAxiosError(error)) {
        console.log("Status:", error.response?.status);
        console.log("Response:", error.response?.data);
        toast.error(error.response?.data?.message || "Something went wrong");
    } else {
        console.log(error);
    }
}

    }
    
    const fetchUser = async()=>{
        try{
                const{data} = await api.get('/api/auth/verify');
                if(data.user)
                {
                    setUser(data.user as  IUser)
                    setIsLoggedIn(true)

                }
            }
            catch (error) {
    if (axios.isAxiosError(error)) {
        console.log("Status:", error.response?.status);
        console.log("Response:", error.response?.data);
        toast.error(error.response?.data?.message || "Something went wrong");
    } else {
        console.log(error);
    }
}
    }
    useEffect(()=>{
       ( async ()=> {
        await fetchUser();
       })();
    },[])

    const value = {
        user,setUser,
        isLoggedIn,setIsLoggedIn,
        signUp,login,logout
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}
export const useauth = () => useContext(AuthContext);