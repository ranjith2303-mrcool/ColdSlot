import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { RegisterSchema } from "../components/formschema/RegisterSchema";
import API from "../components/api";
function Register(){
  const navigate=useNavigate();
  const {register,handleSubmit,formState: { errors },} = useForm({
    resolver: zodResolver(RegisterSchema),
  });
  async function onSubmit(data){
    try {
      const response =await API.post("/api/users/register",data);
      console.log(response.data);
      alert("Register Success");
      navigate("/login");
    }catch(error){
      alert(error.response?.data?.message||"Register Failed");
    }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md space-y-4 rounded-xl bg-white p-8 shadow-md">
        <h2 className="text-center text-2xl font-bold text-gray-800">Register</h2>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
        <input id="name" type="text" placeholder="Enter your name" {...register("name")} className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"/>
        <p className="text-sm text-red-600">{errors.name?.message}</p>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
        <input id="email" type="email" placeholder="Enter your email" {...register("email")} className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"/>
        <p className="text-sm text-red-600">{errors.email?.message}</p>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
        <input id="password" type="password" placeholder="Enter your password" {...register("password")} className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"/>
        <p className="text-sm text-red-600">{errors.password?.message}</p>
        <label htmlFor="age" className="block text-sm font-medium text-gray-700">Age</label>
        <input id="age" type="number" placeholder="Enter your age" {...register("age")} className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"/>
        <p className="text-sm text-red-600">{errors.age?.message}</p>
        <label htmlFor="role" className="block text-sm font-medium text-gray-700">Register as</label>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-gray-700"><input type="radio" value="trader" {...register("role")} className="accent-blue-600"/>Trader</label>
          <label className="flex items-center gap-2 text-gray-700"><input type="radio" value="operator" {...register("role")} className="accent-blue-600"/>Operator</label>
        </div>
        <p className="text-sm text-red-600">{errors.role?.message}</p>
        <button type="submit" className="w-full rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Submit</button>
      </form>
    </div>
  );
}

export default Register;