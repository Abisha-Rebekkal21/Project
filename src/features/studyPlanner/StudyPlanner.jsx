import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { 
  Calendar, 
  Plus, 
  CheckCircle, 
  Circle, 
  Brain, 
  TrendingUp, 
  Clock, 
  Target,
  Sparkles,
  Loader2,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import AIRecommendations from '../intelligence/AIRecommendations';

const StudyPlanner = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const [schedule, setSchedule] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    examDate: '',
    dailyStudyHours: 4,
    targetSubjects: []
  });

  useEffect(() => {
    fetchCurrentSchedule();
    fetchRecommendations();
  }, []);

  const fetchCurrentSchedule = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/study/current');
      setSchedule(data);
    } catch (error) {
      console.error('Error fetching schedule:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const { data } = await axios.get('/study/recommendations');
      setRecommendations(data.recommendations || []);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      setGenerating(true);
      const { data } = await axios.post('/study/generate', {
        ...formData,
        targetSubjects: formData.targetSubjects.split(',').map(s => s.trim())
      });
      setSchedule(data);
      setShowForm(false);
    } catch (error) {
      console.error('Error generating plan:', error);
      const msg = error.response?.data?.message || 'Failed to generate plan. Please try again.';
      alert(msg);
    } finally {
      setGenerating(false);
    }
  };

  const handleReschedule = async () => {
    try {
      setRescheduling(true);
      const { data } = await axios.post('/study/reschedule');
      setSchedule(data);
      alert('Missed tasks have been successfully redistributed into your remaining schedule!');
    } catch (error) {
      console.error('Error rescheduling:', error);
      const msg = error.response?.data?.message || 'Failed to reschedule. Make sure you have missed tasks and try again.';
      alert(msg);
    } finally {
      setRescheduling(false);
    }
  };

  const toggleTaskStatus = async (dateIndex, taskIndex) => {
    try {
      const isCompleted = !schedule.schedule[dateIndex].tasks[taskIndex].isCompleted;
      const { data } = await axios.put('/study/task/status', {
        scheduleId: schedule._id,
        dateIndex,
        taskIndex,
        isCompleted
      });
      setSchedule(data);
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Brain className="text-primary w-8 h-8" />
            AI Smart Study Planner
          </h1>
          <p className="text-slate-400 mt-1">Intelligent schedules tailored to your goals</p>
        </div>
        <div className="flex gap-3">
          {schedule && (
            <Button 
              variant="outline"
              onClick={handleReschedule}
              className="flex items-center gap-2 border-primary/50 text-primary hover:bg-primary/10"
              disabled={rescheduling}
            >
              {rescheduling ? <Loader2 className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
              Reschedule Missed
            </Button>
          )}
          <Button 
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {schedule ? 'Generate New Plan' : 'Create Study Plan'}
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Schedule View */}
        <div className="lg:col-span-2 space-y-6">
          {schedule ? (
            <div className="space-y-6">
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                    <Calendar className="text-primary w-5 h-5" />
                    Current Schedule: {schedule.title}
                  </h2>
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {schedule.dailyStudyHours}h/day
                    </span>
                    <span className="flex items-center gap-1">
                      <Target className="w-4 h-4" />
                      Ends: {new Date(schedule.endDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-8">
                  {schedule.schedule.map((day, dIdx) => (
                    <div key={dIdx} className="relative pl-8 border-l border-slate-800 pb-2 last:pb-0">
                      <div className="absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-slate-900" />
                      <h3 className="text-slate-300 font-medium mb-4 flex items-center justify-between">
                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                        {dIdx === 0 && <span className="text-[10px] uppercase tracking-wider bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold">Today</span>}
                      </h3>
                      <div className="grid gap-3">
                        {day.tasks.map((task, tIdx) => (
                          <motion.div 
                            key={tIdx}
                            whileHover={{ scale: 1.01 }}
                            className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                              task.isCompleted 
                                ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-400' 
                                : 'bg-slate-800/40 border-slate-700/50 hover:border-primary/30'
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <button 
                                onClick={() => toggleTaskStatus(dIdx, tIdx)}
                                className="focus:outline-none"
                              >
                                {task.isCompleted ? (
                                  <CheckCircle className="w-6 h-6 text-emerald-500" />
                                ) : (
                                  <Circle className="w-6 h-6 text-slate-600 hover:text-primary transition-colors" />
                                )}
                              </button>
                              <div>
                                <p className={`font-medium ${task.isCompleted ? 'line-through' : 'text-white'}`}>
                                  {task.name}
                                </p>
                                <div className="flex items-center gap-3 mt-1 text-xs">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {task.duration}h
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-full ${
                                    task.priority === 'High' ? 'bg-rose-500/10 text-rose-400' :
                                    task.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400' :
                                    'bg-slate-500/10 text-slate-400'
                                  }`}>
                                    {task.priority}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Brain className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-2">No active study plan</h2>
              <p className="text-slate-400 max-w-sm mb-6">
                Let our AI generate a personalized study schedule based on your goals and exam dates.
              </p>
              <Button onClick={() => setShowForm(true)}>Get Started</Button>
            </div>
          )}
        </div>

        {/* Sidebar: Recommendations & Analytics */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-indigo-500/10 to-primary/10 border-primary/20">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="text-primary w-5 h-5" />
              <h3 className="font-semibold text-white">AI Recommendations</h3>
            </div>
            <div className="space-y-4">
              {recommendations.length > 0 ? (
                recommendations.map((rec, idx) => (
                  <div key={idx} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                    <p className="text-sm font-medium text-white">{rec.topic}</p>
                    <p className="text-xs text-slate-400 mt-1">{rec.reason}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wider bg-primary/20 text-primary px-2 py-0.5 rounded-full">
                        {rec.resourceType}
                      </span>
                      <button className="text-primary text-xs flex items-center gap-1 hover:underline">
                        Explore <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic">Complete some tasks to get personalized recommendations.</p>
              )}
            </div>
          </Card>

          <Card className="border-slate-800 bg-slate-900/50">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="text-emerald-500 w-5 h-5" />
              <h3 className="font-semibold text-white">Learning Insights</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Completion Rate</p>
                  <p className="text-2xl font-bold text-white">72%</p>
                </div>
                <div className="text-emerald-500 text-sm flex items-center gap-1 mb-1">
                  <TrendingUp className="w-4 h-4" />
                  +5%
                </div>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '72%' }} />
              </div>
              <p className="text-xs text-slate-400">
                You're on track! Focus more on <span className="text-white font-medium">System Design</span> this week.
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* AI Recommendations Section */}
      <div className="pt-8 border-t border-slate-800">
        <AIRecommendations />
      </div>

      {/* Generation Form Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 p-8 rounded-2xl w-full max-w-lg shadow-2xl"
            >
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Sparkles className="text-primary" />
                Configure Your AI Plan
              </h2>
              <form onSubmit={handleGenerate} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Plan Name (e.g. Google Interview Prep)</label>
                  <input 
                    required
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    placeholder="Enter plan name..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Target Exam Date</label>
                    <input 
                      required
                      type="date"
                      value={formData.examDate}
                      onChange={(e) => setFormData({...formData, examDate: e.target.value})}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Daily Study Hours</label>
                    <input 
                      required
                      type="number"
                      min="1"
                      max="16"
                      value={formData.dailyStudyHours}
                      onChange={(e) => setFormData({...formData, dailyStudyHours: e.target.value})}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Subjects (comma separated)</label>
                  <textarea 
                    required
                    rows="3"
                    value={formData.targetSubjects}
                    onChange={(e) => setFormData({...formData, targetSubjects: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    placeholder="e.g. Data Structures, Algorithms, System Design, DBMS"
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1"
                    disabled={generating}
                  >
                    {generating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Generating...
                      </>
                    ) : 'Generate Plan'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StudyPlanner;
