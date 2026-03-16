"use client";
import { useState, useEffect } from "react";
// Import các Icon từ thư viện lucide
import { PlusCircle, ListTodo, Trash2, CheckCircle2, Circle, ClipboardList } from "lucide-react";
// Import thư viện tạo hiệu ứng chuyển động
import { motion, AnimatePresence } from "framer-motion";
// Import thư viện tạo ID duy nhất cho mỗi task
import { v4 as uuidv4 } from "uuid";
// Import thư viện hiện thông báo Toast
import toast, { Toaster } from "react-hot-toast";

export default function Home() {
  const [tasks, setTasks] = useState([]); // Danh sách công việc
  const [inputValue, setInputValue] = useState(""); // Nội dung đang nhập
  const [filter, setFilter] = useState("all"); // Bộ lọc: all, active, completed
  const [isLoaded, setIsLoaded] = useState(false); // Trạng thái kiểm tra đã tải xong dữ liệu chưa

  // 1. LẤY DỮ LIỆU TỪ MÁY TÍNH KHI VỪA MỞ WEB
  useEffect(() => {
    const saved = localStorage.getItem("todo-tasks");
    if (saved) setTasks(JSON.parse(saved));
    setIsLoaded(true); // Đánh dấu là đã tải xong
  }, []);

  // 2. TỰ ĐỘNG LƯU DỮ LIỆU MỖI KHI DANH SÁCH THAY ĐỔI
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("todo-tasks", JSON.stringify(tasks));
    }
  }, [tasks, isLoaded]);

  // 3. HÀM THÊM CÔNG VIỆC MỚI
  const addTask = (e) => {
    e.preventDefault(); // Chặn việc load lại trang của Form
    if (!inputValue.trim()) return toast.error("Nhập công việc đi bạn ơi!");
    
    const newTask = { id: uuidv4(), text: inputValue, completed: false };
    setTasks([newTask, ...tasks]); // Thêm vào đầu danh sách
    setInputValue(""); // Xóa trắng ô nhập
    toast.success("Thêm thành công!");
  };

  // 4. HÀM ĐÁNH DẤU HOÀN THÀNH
  const toggleComplete = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  // 5. HÀM XÓA CÔNG VIỆC
  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
    toast.success("Đã xóa!");
  };

  // 6. XỬ LÝ BỘ LỌC (Lọc dữ liệu hiển thị ra màn hình)
  const filteredTasks = tasks.filter(t => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  // Chặn lỗi hiển thị sai lệch giữa Server và Client (Hydration Error)
  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1518655048521-f130df041f66?q=80&w=2000')] bg-cover bg-center flex items-center justify-center p-4 sm:p-8 font-sans relative">
      {/* Lớp phủ mờ nền */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"></div>
      
      {/* Thành phần hiện thông báo */}
      <Toaster position="top-center" />

      {/* Box Todo chính */}
      <div className="relative z-10 w-full max-w-xl bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-6 sm:p-8 flex flex-col max-h-[90vh]">
        
        {/* Tiêu đề & Thống kê */}
        <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-3 rounded-2xl text-blue-600"><ListTodo size={28} /></div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">Công việc</h1>
          </div>
          <div className="text-sm font-semibold text-blue-600 bg-blue-50 px-4 py-2 rounded-full shadow-inner">
            {tasks.filter(t => t.completed).length} / {tasks.length} Xong
          </div>
        </div>

        {/* Form nhập liệu */}
        <form onSubmit={addTask} className="flex gap-2 sm:gap-3 mb-6 relative group">
          <input
            type="text" 
            value={inputValue} 
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Thêm công việc mới..."
            className="flex-1 px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:outline-none focus:border-blue-500 transition-all text-gray-700 shadow-sm"
          />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-5 sm:px-6 rounded-2xl transition-all shadow-lg hover:scale-105 active:scale-95">
            <PlusCircle size={26} />
          </button>
        </form>

        {/* Nút Lọc */}
        <div className="flex gap-2 mb-6 bg-gray-100 p-1.5 rounded-2xl">
          {['all', 'active', 'completed'].map((f) => (
            <button 
              key={f} 
              onClick={() => setFilter(f)}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${filter === f ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              {f === 'all' ? 'Tất cả' : f === 'active' ? 'Đang làm' : 'Đã xong'}
            </button>
          ))}
        </div>

        {/* Danh sách hiển thị */}
        <div className="overflow-y-auto flex-1 pr-2 custom-scrollbar">
          {filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <ClipboardList size={64} className="mb-4 text-gray-300" strokeWidth={1.5} />
              <p className="text-lg">Không có công việc nào!</p>
            </div>
          ) : (
            <ul className="space-y-3 pb-2">
              <AnimatePresence>
                {filteredTasks.map((task) => (
                  <motion.li 
                    key={task.id} 
                    initial={{ opacity: 0, y: 15 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`group flex items-center justify-between p-4 sm:p-5 rounded-2xl shadow-sm border transition-all duration-300 ${task.completed ? "bg-gray-50 border-gray-100" : "bg-white border-blue-50 hover:border-blue-200"}`}
                  >
                    <div className="flex items-center gap-4 cursor-pointer flex-1" onClick={() => toggleComplete(task.id)}>
                      {task.completed ? <CheckCircle2 className="text-green-500" size={26} /> : <Circle className="text-gray-300 group-hover:text-blue-400 transition-colors" size={26} />}
                      <span className={`flex-1 text-[15px] sm:text-base transition-all duration-300 ${task.completed ? "line-through text-gray-400" : "text-gray-700 font-medium"}`}>
                        {task.text}
                      </span>
                    </div>
                    <button onClick={() => deleteTask(task.id)} className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2.5 rounded-xl transition-all">
                      <Trash2 size={20} />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}