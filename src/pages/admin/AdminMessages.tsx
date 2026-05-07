import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { Message, User } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Send, User as UserIcon } from 'lucide-react';
import { format } from 'date-fns';

const AdminMessages = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<{ [key: string]: Message[] }>({});
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [usersMap, setUsersMap] = useState<{ [key: string]: User }>({});
  const [reply, setReply] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();
    
    const channel = supabase
      .channel('public:messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
           handleNewMessage(payload.new as Message);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
      scrollToBottom();
  }, [selectedUserId, conversations]);

  const fetchMessages = async () => {
    const { data: messages, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && messages) {
       // Group by user
       const grouped: { [key: string]: Message[] } = {};
       const userIds = new Set<string>();

       messages.forEach((msg: Message) => {
           const userId = msg.sender_id === user?.id ? msg.receiver_id : msg.sender_id;
           if (!userId) return; // Should not happen for valid convos
           
           if (!grouped[userId]) grouped[userId] = [];
           grouped[userId].push(msg);
           userIds.add(userId);
       });

       setConversations(grouped);
       fetchUsers(Array.from(userIds));
    }
  };

  const fetchUsers = async (userIds: string[]) => {
      if (userIds.length === 0) return;
      const { data, error } = await supabase.from('profiles').select('*').in('id', userIds);
      if (!error && data) {
          const map: { [key: string]: User } = {};
          data.forEach((u: any) => map[u.id] = u);
          setUsersMap(map);
      }
  };

  const handleNewMessage = (msg: Message) => {
      setConversations(prev => {
          const userId = msg.sender_id === user?.id ? msg.receiver_id : msg.sender_id;
          if (!userId) return prev;
          
          const newConvo = prev[userId] ? [...prev[userId], msg] : [msg];
          return { ...prev, [userId]: newConvo };
      });
  };
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendReply = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedUserId || !reply.trim() || !user) return;

      const messageData = {
          sender_id: user.id,
          receiver_id: selectedUserId,
          content: reply,
          is_admin_message: true,
      };

      const { error } = await supabase.from('messages').insert([messageData]);
      if (!error) {
          setReply('');
      }
  };

  return (
    <div className="flex h-[calc(100vh-100px)] bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
      {/* Sidebar List */}
      <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <h2 className="font-bold text-gray-700">Conversations</h2>
        </div>
        <ul>
          {Object.keys(conversations).map((userId) => {
             const lastMsg = conversations[userId][conversations[userId].length - 1];
             const u = usersMap[userId];
             return (
              <li
                key={userId}
                onClick={() => setSelectedUserId(userId)}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedUserId === userId ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-gray-900">{u?.full_name || 'Unknown User'}</span>
                  <span className="text-xs text-gray-500">{format(new Date(lastMsg.created_at), 'MMM d, HH:mm')}</span>
                </div>
                <p className="text-sm text-gray-500 truncate">{lastMsg.content}</p>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Chat Area */}
      <div className="w-2/3 flex flex-col">
        {selectedUserId ? (
          <>
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center">
               <UserIcon className="h-5 w-5 mr-2 text-gray-500" />
               <span className="font-bold text-gray-700">{usersMap[selectedUserId]?.full_name}</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {conversations[selectedUserId]?.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.is_admin_message ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-lg ${
                       msg.is_admin_message
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <p className={`text-xs mt-1 ${msg.is_admin_message ? 'text-indigo-200' : 'text-gray-400'}`}>
                        {format(new Date(msg.created_at), 'HH:mm')}
                    </p>
                  </div>
                </div>
              ))}
               <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendReply} className="p-4 border-t border-gray-200 bg-white">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Type a reply..."
                  className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex justify-center items-center text-gray-400">
            Select a conversation to start chatting
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminMessages;
