import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { Sparkles, Brain, BookOpen, Video, Code, ChevronRight, Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const AIRecommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/study/recommendations');
      setRecommendations(data.recommendations || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      const msg = err.response?.data?.message || 'Failed to load personalized recommendations.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'video': return <Video className="w-4 h-4" />;
      case 'article': return <BookOpen className="w-4 h-4" />;
      case 'practice problems': return <Code className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-slate-400">AI is analyzing your progress...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Brain className="text-primary w-6 h-6" />
          Intelligent Recommendations
        </h2>
        <Button variant="ghost" size="sm" onClick={fetchRecommendations} className="text-primary">
          Refresh AI
        </Button>
      </div>

      {error ? (
        <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-4 text-rose-400">
          <AlertCircle className="w-6 h-6 shrink-0" />
          <p>{error}</p>
        </div>
      ) : recommendations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.map((rec, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="h-full border-slate-800 bg-slate-900/40 hover:border-primary/30 transition-all group">
                <div className="flex flex-col h-full">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      {getIcon(rec.resourceType)}
                    </div>
                    <span className="text-[10px] uppercase tracking-wider bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700">
                      {rec.resourceType}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-primary transition-colors">
                    {rec.topic}
                  </h3>
                  
                  <p className="text-sm text-slate-400 flex-1 line-clamp-3">
                    {rec.reason}
                  </p>
                  
                  <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-500 italic">Personalized for you</span>
                    <button className="flex items-center gap-1 text-primary font-medium text-sm group/btn">
                      Explore Resource
                      <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="p-12 bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl text-center">
          <Sparkles className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-300">No recommendations yet</h3>
          <p className="text-sm text-slate-500 mt-2 max-w-xs mx-auto">
            Keep practicing! Once we have more data about your learning patterns, our AI will start suggesting topics.
          </p>
        </div>
      )}
    </div>
  );
};

export default AIRecommendations;
