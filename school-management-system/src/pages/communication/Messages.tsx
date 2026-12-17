import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, CheckCheck, Check, Search, Paperclip } from "lucide-react";
import { toast } from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import api from "../../services/api";

interface ChatMessage {
    id: string;
    sender: "STUDENT" | "TEACHER";
    text: string;
    timestamp: string;
    status: "SENT" | "DELIVERED" | "READ";
}

interface ChatContact {
    id: string;
    name: string;
    role: string;
    avatar: string;
    online: boolean;
    lastMessage: string;
    lastMessageTime: string;
    unreadCount: number;
    messages: ChatMessage[];
    autoReplyText?: string;
}

const INITIAL_CONTACTS: ChatContact[] = [
    {
        id: "c1",
        name: "Mrs. Shanti Sharma",
        role: "Class Teacher & Math Instructor",
        avatar: "S",
        online: true,
        lastMessage: "Make sure to solve Exercise 4.2 before Monday's lecture.",
        lastMessageTime: "09:42 AM",
        unreadCount: 2,
        autoReplyText: "Hello! Thank you for your message. I am currently out of class, but I will check this and get back to you shortly. Feel free to review the quadratic equations formula sheet in the meantime.",
        messages: [
            { id: "m1", sender: "TEACHER", text: "Hello Rahul, how is your preparation going for the upcoming unit tests?", timestamp: "09:30 AM", status: "READ" },
            { id: "m2", sender: "STUDENT", text: "Hello ma'am, it is going well. I am just completing the homework worksheet.", timestamp: "09:35 AM", status: "READ" },
            { id: "m3", sender: "TEACHER", text: "Good. Make sure to solve Exercise 4.2 before Monday's lecture.", timestamp: "09:42 AM", status: "READ" }
        ]
    },
    {
        id: "c2",
        name: "Mr. Raj Kumar",
        role: "Physics Instructor",
        avatar: "R",
        online: false,
        lastMessage: "Yes, you can submit the lab experiment sheet tomorrow.",
        lastMessageTime: "Yesterday",
        unreadCount: 0,
        autoReplyText: "Hello Rahul, I have received your query. I will review it and reply as soon as I am free.",
        messages: [
            { id: "m4", sender: "STUDENT", text: "Sir, can I submit the Ohm's law verification practical file by tomorrow instead of today?", timestamp: "04:15 PM", status: "READ" },
            { id: "m5", sender: "TEACHER", text: "Yes, you can submit the lab experiment sheet tomorrow.", timestamp: "05:00 PM", status: "READ" }
        ]
    },
    {
        id: "c3",
        name: "Administrative Office",
        role: "School Admin Desk",
        avatar: "A",
        online: true,
        lastMessage: "Your term tuition fee receipt has been updated in the portal.",
        lastMessageTime: "2 days ago",
        unreadCount: 0,
        messages: [
            { id: "m6", sender: "STUDENT", text: "Hello, I wanted to verify if my payment receipt for Q3 was approved.", timestamp: "11:00 AM", status: "READ" },
            { id: "m7", sender: "TEACHER", text: "Your term tuition fee receipt has been updated in the portal.", timestamp: "02:30 PM", status: "READ" }
        ]
    }
];

const ASSIGNED_TEACHERS = [
    { name: "Mrs. Shanti Sharma", role: "Class Teacher & Math Instructor", avatar: "S" },
    { name: "Mr. Raj Kumar", role: "Physics Instructor", avatar: "R" },
    { name: "Mr. R.K. Verma", role: "Chemistry Instructor", avatar: "V" },
    { name: "Ms. Priya Sen", role: "English Literature Instructor", avatar: "P" },
    { name: "Mrs. Anjali Mehta", role: "Computer Science Instructor", avatar: "A" }
];

const ASSIGNED_STUDENTS = [
    { name: "Rahul Kumar", role: "Class 10-A Student", avatar: "R" },
    { name: "Priya Patel", role: "Class 10-A Student", avatar: "P" },
    { name: "Pooja Hegde", role: "Class 10-A Student", avatar: "H" },
    { name: "Rahul Sharma", role: "Class 10-A Student", avatar: "S" }
];

const Messages = () => {
    const { user } = useAuth();
    const role = user?.role || "";
    const isStudentOrParent = role === "STUDENT" || role === "PARENT";

    const [contacts, setContacts] = useState<ChatContact[]>([]);
    const [activeContact, setActiveContact] = useState<ChatContact | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [messageText, setMessageText] = useState("");
    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const currentUserId = user?.id;

    useEffect(() => {
        const loadContacts = async () => {
            try {
                const response = await api.get("/communication/messages/contacts");
                const mapped = (response.data.data || []).map((contact: any): ChatContact => ({
                    id: contact._id,
                    name: contact.name,
                    role: contact.role,
                    avatar: contact.name?.charAt(0) || "?",
                    online: false,
                    lastMessage: "No messages yet",
                    lastMessageTime: "",
                    unreadCount: 0,
                    messages: []
                }));
                setContacts(mapped);
                if (mapped.length > 0) setActiveContact(mapped[0]);
            } catch (error) {
                console.error("Message contacts could not be loaded:", error);
                toast.error("Message contacts could not be loaded.");
            }
        };
        void loadContacts();
    }, []);

    const loadConversation = async (contact: ChatContact) => {
        try {
            const response = await api.get(`/communication/messages/${contact.id}`);
            const messages = (response.data.data || []).map((message: any): ChatMessage => ({
                id: message._id,
                sender: String(message.senderId) === String(currentUserId) ? "STUDENT" : "TEACHER",
                text: message.fileName ? `📎 Sent file: ${message.fileName}` : message.text,
                timestamp: new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                status: message.status
            }));
            const latestMessage = messages[messages.length - 1];
            const updatedContact = { ...contact, messages, lastMessage: latestMessage?.text || "No messages yet" };
            setContacts(prev => prev.map(item => item.id === contact.id ? updatedContact : item));
            setActiveContact(updatedContact);
        } catch (error) {
            console.error("Conversation could not be loaded:", error);
            toast.error("Conversation could not be loaded.");
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [activeContact?.messages]);

    // Handle dropdown select to start new chat
    const handleDropdownSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const contact = contacts.find(item => item.id === e.target.value);
        if (contact) void loadConversation(contact);
        // Reset dropdown selection
        e.target.value = "";
    };

    // Handle send message
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageText.trim() || !activeContact) return;

        try {
            await api.post("/communication/messages", {
                recipientId: activeContact.id,
                text: messageText.trim()
            });
            setMessageText("");
            await loadConversation(activeContact);
        } catch (error) {
            console.error("Message send failed:", error);
            toast.error("Message could not be sent.");
        }
    };

    // Handle paperclip file upload click
    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0 || !activeContact) return;
        const file = files[0];
        try {
            const formData = new FormData();
            formData.append("file", file);
            const uploadResponse = await api.post("/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
            await api.post("/communication/messages", {
                recipientId: activeContact.id,
                fileUrl: uploadResponse.data.data.url,
                fileName: uploadResponse.data.data.originalName
            });
            await loadConversation(activeContact);
            toast.success(`File "${file.name}" sent successfully.`);
        } catch (error) {
            console.error("File message failed:", error);
            toast.error("File could not be sent.");
        } finally {
            e.target.value = "";
        }
    };

    const handleSelectContact = (contact: ChatContact) => {
        // Clear unread count on selection
        const clearedContact = { ...contact, unreadCount: 0 };
        setContacts(prev => prev.map(c => c.id === contact.id ? clearedContact : c));
        void loadConversation(clearedContact);
    };

    const filteredContacts = contacts.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "SENT":
                return <Check size={14} className="text-slate-400" />;
            case "DELIVERED":
                return <CheckCheck size={14} className="text-slate-400" />;
            case "READ":
                return <CheckCheck size={14} className="text-blue-500" />;
            default:
                return null;
        }
    };

    const dropdownList = contacts;

    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl h-[calc(100vh-12rem)] flex flex-col">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <MessageSquare size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Messages & Inquiry Desk</h1>
                        <p className="text-sm text-slate-500 mt-0.5">Communicate directly with your class teacher, course instructors, and admin helpdesk</p>
                    </div>
                </div>
            </div>

            {/* Chat Shell Grid */}
            <div className="flex-1 min-h-0 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex">
                
                {/* Contacts List Sidebar */}
                <div className="w-80 border-r border-slate-200 flex flex-col shrink-0">
                    
                    {/* Dropdown Select to Start New Conversation */}
                    <div className="p-4 border-b border-slate-200 bg-slate-50/50 space-y-2">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                            {isStudentOrParent ? "Chat with Assigned Teacher" : "Start Chat with Student"}
                        </label>
                        <select
                            onChange={handleDropdownSelect}
                            defaultValue=""
                            className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2.5 text-xs text-slate-700 focus:border-blue-600 outline-none transition cursor-pointer font-bold shadow-sm"
                        >
                            <option value="" disabled>-- Select a Contact --</option>
                            {dropdownList.map((item, idx) => (
                                <option key={idx} value={item.name}>
                                    {item.name} ({item.role.split(" ")[0]})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Contact Search */}
                    <div className="p-4 border-b border-slate-200">
                        <div className="relative">
                            <Search className="absolute top-2.5 left-3 text-slate-400" size={16} />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search conversations..."
                                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 bg-slate-50/50 font-semibold"
                            />
                        </div>
                    </div>

                    {/* Contacts scroll area */}
                    <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                        {filteredContacts.map(contact => {
                            const isSelected = contact.id === activeContact?.id;
                            return (
                                <button
                                    key={contact.id}
                                    onClick={() => handleSelectContact(contact)}
                                    className={`w-full text-left p-4 hover:bg-slate-50/50 transition cursor-pointer flex gap-3 relative ${
                                        isSelected ? "bg-blue-50/40" : ""
                                    }`}
                                >
                                    {/* Avatar */}
                                    <div className="relative shrink-0">
                                        <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 uppercase">
                                            {contact.avatar}
                                        </div>
                                        {contact.online && (
                                            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-white"></span>
                                        )}
                                    </div>

                                    {/* Text Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-bold text-slate-800 text-xs truncate">{contact.name}</h4>
                                            <span className="text-xxs text-slate-400 font-semibold">{contact.lastMessageTime}</span>
                                        </div>
                                        <p className="text-xxs text-slate-400 truncate mt-0.5 font-semibold">{contact.role}</p>
                                        <p className="text-xxs text-slate-500 truncate mt-1 leading-snug">{contact.lastMessage}</p>
                                    </div>

                                    {/* Unread badge */}
                                    {contact.unreadCount > 0 && !isSelected && (
                                        <span className="absolute right-4 bottom-4 bg-blue-600 text-white font-extrabold text-xxs h-4 min-w-4 px-1 rounded-full flex items-center justify-center shadow-sm">
                                            {contact.unreadCount}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Main Chat Box Panel */}
                <div className="flex-1 flex flex-col min-w-0 bg-slate-50/30">
                    {activeContact ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 uppercase">
                                        {activeContact.avatar}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-sm leading-tight">{activeContact.name}</h3>
                                        <p className="text-xxs text-slate-400 font-semibold">{activeContact.role}</p>
                                    </div>
                                </div>
                                <span className={`text-xxs font-bold px-2 py-0.5 rounded-full ${
                                    activeContact.online ? "bg-green-50 text-green-700 border border-green-200" : "bg-slate-100 text-slate-500"
                                }`}>
                                    {activeContact.online ? "Online" : "Away"}
                                </span>
                            </div>

                            {/* Messages Timeline */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {activeContact.messages.map((msg, index) => {
                                    const isMe = msg.sender === (isStudentOrParent ? "STUDENT" : "TEACHER");
                                    return (
                                        <div 
                                            key={msg.id || index}
                                            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                                        >
                                            <div className={`max-w-[70%] rounded-2xl p-3 shadow-sm ${
                                                isMe 
                                                    ? "bg-blue-600 text-white rounded-br-none" 
                                                    : "bg-white text-slate-800 border border-slate-100 rounded-bl-none"
                                            }`}>
                                                {msg.text.startsWith("📎 Sent file:") ? (
                                                    <div className="flex items-center gap-2">
                                                        <Paperclip size={16} className={isMe ? "text-white" : "text-blue-500"} />
                                                        <span className="font-bold underline cursor-pointer hover:opacity-85 text-xs truncate max-w-[200px]">
                                                            {msg.text.replace("📎 Sent file: ", "")}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <p className="text-xs leading-relaxed">{msg.text}</p>
                                                )}
                                                <div className="flex items-center justify-end gap-1 mt-1 text-[10px] opacity-75">
                                                    <span>{msg.timestamp}</span>
                                                    {isMe && getStatusIcon(msg.status)}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Message Entry Input */}
                            <form 
                                onSubmit={handleSendMessage}
                                className="p-4 border-t border-slate-200 bg-white flex gap-3 items-center shrink-0"
                            >
                                <input 
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    className="hidden"
                                    accept=".pdf,.zip,.png,.jpg,.jpeg,.doc,.docx"
                                />
                                <button
                                    type="button"
                                    onClick={triggerFileSelect}
                                    className="p-2 text-slate-450 hover:text-slate-650 cursor-pointer rounded-lg hover:bg-slate-50 transition"
                                    title="Attach File"
                                >
                                    <Paperclip size={18} />
                                </button>
                                <input
                                    type="text"
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    placeholder={`Write a message to ${activeContact.name.split(" ")[0]}...`}
                                    className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                />
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl cursor-pointer shadow-md shadow-blue-500/20 transition flex items-center justify-center shrink-0"
                                >
                                    <Send size={15} />
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                            <MessageSquare size={48} className="mb-3 text-slate-300" />
                            <p className="text-sm font-semibold">Select a contact to begin messaging.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Messages;
