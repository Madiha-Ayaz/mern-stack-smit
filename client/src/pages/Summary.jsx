import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FileText,
  Sparkles,
  Copy,
  Download,
  ArrowLeft,
  Loader,
  CheckCircle,
  Brain,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { notesService, summaryService } from '../services/apiService';
import toast from 'react-hot-toast';

const Summary = () => {
  const { noteId } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [summaries, setSummaries] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [selectedType, setSelectedType] = useState('detailed');
  const [loading, setLoading] = useState(true);

  const summaryTypes = [
    { value: 'short', label: 'Short Summary', desc: 'Quick 2-3 sentence overview' },
    { value: 'detailed', label: 'Detailed Summary', desc: 'Comprehensive analysis' },
    { value: 'bullet_points', label: 'Bullet Points', desc: 'Key points in list format' },
    { value: 'key_topics', label: 'Key Topics', desc: 'Main concepts explained' },
  ];

  useEffect(() => {
    fetchData();
  }, [noteId]);

  const fetchData = async () => {
    try {
      const [noteRes, summariesRes] = await Promise.all([
        notesService.getNote(noteId),
        summaryService.getNoteSummaries(noteId),
      ]);

      setNote(noteRes.data.note);
      setSummaries(summariesRes.data.summaries);
    } catch (error) {
      toast.error('Failed to load note');
      navigate('/notes');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);

    try {
      const response = await summaryService.generate({
        noteId,
        summaryType: selectedType,
      });

      setSummaries([response.data.summary, ...summaries]);
      toast.success('Summary generated successfully! 🎉');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate summary');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = (content) => {
    navigator.clipboard.writeText(content);
    toast.success('Copied to clipboard!');
  };

  const handleDownload = (summary) => {
    const blob = new Blob([summary.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.title}-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <button
          onClick={() => navigate('/notes')}
          className="p-2 glass rounded-lg hover:bg-white/10 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold gradient-text mb-1">{note?.title}</h1>
          <p className="text-gray-400">{note?.description || 'No description'}</p>
        </div>
      </motion.div>

      {/* Note Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <FileText className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Category</p>
              <p className="text-white font-semibold">{note?.category}</p>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-400">Uploaded</p>
            <p className="text-white font-semibold">
              {new Date(note?.createdAt).toLocaleDateString()}
            </p>
          </div>
          <a
            href={note?.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            View Original File
          </a>
        </div>
      </motion.div>

      {/* Generate Summary Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30"
      >
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-bold text-white">Generate AI Summary</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {summaryTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => setSelectedType(type.value)}
              className={`p-4 rounded-lg text-left transition-all ${
                selectedType === type.value
                  ? 'bg-purple-500/30 border-2 border-purple-500'
                  : 'glass hover:bg-white/10 border-2 border-transparent'
              }`}
            >
              <p className="text-white font-semibold mb-1">{type.label}</p>
              <p className="text-xs text-gray-400">{type.desc}</p>
            </button>
          ))}
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {generating ? (
            <span className="flex items-center justify-center gap-2">
              <Loader className="w-5 h-5 animate-spin" />
              Generating with AI...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Brain className="w-5 h-5" />
              Generate Summary
            </span>
          )}
        </button>
      </motion.div>

      {/* Summaries List */}
      {summaries.length > 0 ? (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white">Generated Summaries</h2>
          {summaries.map((summary, index) => (
            <motion.div
              key={summary._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/20 rounded-lg">
                    <Sparkles className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-white font-semibold capitalize">
                      {summary.summaryType.replace('_', ' ')} Summary
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(summary.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCopy(summary.content)}
                    className="p-2 glass rounded-lg hover:bg-white/10 transition-all"
                    title="Copy"
                  >
                    <Copy className="w-4 h-4 text-gray-400" />
                  </button>
                  <button
                    onClick={() => handleDownload(summary)}
                    className="p-2 glass rounded-lg hover:bg-white/10 transition-all"
                    title="Download"
                  >
                    <Download className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="prose prose-invert max-w-none">
                <ReactMarkdown className="text-gray-300 leading-relaxed">
                  {summary.content}
                </ReactMarkdown>
              </div>

              {/* Keywords */}
              {summary.keywords && summary.keywords.length > 0 && (
                <div className="mt-6 pt-4 border-t border-white/10">
                  <p className="text-sm text-gray-400 mb-2">Keywords:</p>
                  <div className="flex flex-wrap gap-2">
                    {summary.keywords.map((keyword, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 glass rounded-full text-sm text-purple-300"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="card text-center py-16"
        >
          <Brain className="w-20 h-20 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No summaries yet</h3>
          <p className="text-gray-400">
            Generate your first AI summary using the options above
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default Summary;
