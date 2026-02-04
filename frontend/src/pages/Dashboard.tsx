import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { TaskCard } from '../components/TaskCard';
import { TaskModal } from '../components/TaskModal';
import { taskService } from '../services/task.service';
import { useAuth } from '../context/AuthContext';
import { Task, CreateTaskInput } from '../types';
import { Plus, ClipboardList, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const fetchTasks = async () => {
    try {
      const response = await taskService.getTasks();
      if (response.success && response.data) {
        setTasks(response.data);
      }
    } catch (error) {
      toast.error('Failed to fetch tasks');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreateTask = async (data: CreateTaskInput) => {
    try {
      const response = await taskService.createTask(data);
      if (response.success && response.data) {
        setTasks([response.data, ...tasks]);
        toast.success('Task created successfully');
        setIsModalOpen(false);
      }
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to create task';
      toast.error(message);
    }
  };

  const handleUpdateTask = async (data: CreateTaskInput) => {
    if (!editingTask) return;
    
    try {
      const response = await taskService.updateTask(editingTask.id, data);
      if (response.success && response.data) {
        setTasks(tasks.map((t) => (t.id === editingTask.id ? response.data! : t)));
        toast.success('Task updated successfully');
        setEditingTask(null);
        setIsModalOpen(false);
      }
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to update task';
      toast.error(message);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await taskService.deleteTask(id);
      setTasks(tasks.filter((t) => t.id !== id));
      toast.success('Task deleted successfully');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to delete task';
      toast.error(message);
    }
  };

  const handleStatusChange = async (id: string, status: Task['status']) => {
    try {
      const response = await taskService.updateTask(id, { status });
      if (response.success && response.data) {
        setTasks(tasks.map((t) => (t.id === id ? response.data! : t)));
        toast.success('Status updated');
      }
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to update status';
      toast.error(message);
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const filteredTasks = filterStatus === 'ALL' 
    ? tasks 
    : tasks.filter((t) => t.status === filterStatus);

  const taskStats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === 'PENDING').length,
    inProgress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
    completed: tasks.filter((t) => t.status === 'COMPLETED').length,
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
            <p className="text-gray-600 mt-1">
              {user?.role === 'ADMIN' 
                ? 'Viewing all tasks (Admin)' 
                : 'Manage your tasks'}
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            New Task
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card">
            <div className="text-sm text-gray-500">Total Tasks</div>
            <div className="text-2xl font-bold text-gray-800">{taskStats.total}</div>
          </div>
          <div className="card">
            <div className="text-sm text-yellow-600">Pending</div>
            <div className="text-2xl font-bold text-yellow-600">{taskStats.pending}</div>
          </div>
          <div className="card">
            <div className="text-sm text-blue-600">In Progress</div>
            <div className="text-2xl font-bold text-blue-600">{taskStats.inProgress}</div>
          </div>
          <div className="card">
            <div className="text-sm text-green-600">Completed</div>
            <div className="text-2xl font-bold text-green-600">{taskStats.completed}</div>
          </div>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-4 mb-6">
          <Filter className="h-5 w-5 text-gray-500" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field w-auto"
          >
            <option value="ALL">All Tasks</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        {/* Tasks Grid */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="card text-center py-12">
            <ClipboardList className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-600 mb-2">No tasks found</h3>
            <p className="text-gray-500 mb-4">
              {filterStatus === 'ALL' 
                ? 'Create your first task to get started!' 
                : `No ${filterStatus.toLowerCase().replace('_', ' ')} tasks`}
            </p>
            {filterStatus === 'ALL' && (
              <button onClick={() => setIsModalOpen(true)} className="btn-primary">
                Create Task
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={handleEdit}
                onDelete={handleDeleteTask}
                onStatusChange={handleStatusChange}
                showOwner={user?.role === 'ADMIN'}
              />
            ))}
          </div>
        )}
      </main>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        task={editingTask}
      />
    </div>
  );
};
