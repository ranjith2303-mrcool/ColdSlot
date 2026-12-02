import { LoginSchema } from "../components/formschema/LoginSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../components/api";
function Login() {
  const navigate=useNavigate();
  const location=useLocation();
  const registeredData=location.state;
  const {register,handleSubmit,formState:{errors},}=useForm({
    resolver: zodResolver(LoginSchema),
    defaultValues:{
      email:registeredData?.email||"",
    },
  });
  async function onSubmit(data){
    try{
      const response = await API.post("/api/users/login",data);
      console.log(response.data);
      alert("Login Success");
      if(response.data.user.role === "trader"){
        navigate("/trader");
      }else if(response.data.user.role==="operator"){
        navigate("/operator");
      }
    }catch(error){
      alert(error.response?.data?.message||"Login Failed");
    }
  }
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex min-h-screen flex-col items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-6 text-center text-2xl font-bold text-gray-800"> Login</h2>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-gray-700">Email</label>
        <input id="email" type="email" placeholder="Enter your email" {...register("email")} className="mb-1 w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"/>
        <p className="mb-4 text-sm text-red-500">{errors.email?.message}</p>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-gray-700"> Password </label>
        <input id="password" type="password" placeholder="Enter your password" {...register("password")} className="mb-1 w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"/>
        <p className="mb-4 text-sm text-red-500">{errors.password?.message}</p>
        <button type="submit" className="w-full rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Login</button>
      </div>
    </form>
  );
}

export default Login;