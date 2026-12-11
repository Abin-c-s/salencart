
"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import API from "@/lib/api";
import socket from "@/lib/socket";
import {
    ArrowLeft,
    Send,
    Paperclip,
    MoreVertical,
    ShieldCheck,
    CheckCheck,
    Loader2,
    Image as ImageIcon,
    X,
} from "lucide-react";

function ConversationContent() {
    const params = useParams();
    const router = useRouter();

    const conversationId = params.conversationId;

    const [conversation, setConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [message, setMessage] = useState("");
    const [chatImage, setChatImage] = useState(null);
    const [chatImagePreview, setChatImagePreview] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [onlineUsersList, setOnlineUsersList] = useState([]);
    const [offers, setOffers] = useState([]);
    const [offerLoading, setOfferLoading] = useState(false);
    const [offerActionLoading, setOfferActionLoading] = useState(false);
    const [counterOfferId, setCounterOfferId] = useState(null);
    const [counterAmount, setCounterAmount] = useState("");
    const [counterMessage, setCounterMessage] = useState("");

    const chatEndRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        let isMounted = true;

        const fetchChat = async () => {
            try {
                const token = localStorage.getItem("token");
                const user = JSON.parse(localStorage.getItem("user") || "null");

                if (!token || !user) {
                    router.push("/login");
                    return;
                }

                if (isMounted) setCurrentUser(user);

                const headers = {
                    Authorization: `Bearer ${token}`,
                };

                let currentConversation = null;

                // 1. Try to fetch this conversation directly by ID or listing ID
                try {
                    const singleRes = await API.get(
                        `/api/chats/conversations/${conversationId}`,
                        { headers }
                    );
                    if (singleRes.data?.conversation) {
                        currentConversation = singleRes.data.conversation;
                    }
                } catch {
                    // Fallback to inbox or listing resolution
                }

                // 2. If not found directly, check the user's inbox conversations
                if (!currentConversation) {
                    try {
                        const conversationResponse = await API.get(
                            "/api/chats/conversations",
                            { headers }
                        );
                        const conversations =
                            conversationResponse.data.conversations || [];

                        currentConversation =
                            conversations.find(
                                (item) => Number(item.id) === Number(conversationId)
                            ) ||
                            conversations.find(
                                (item) => Number(item.listingId) === Number(conversationId)
                            );
                    } catch (inboxErr) {
                        console.error("Inbox fetch error:", inboxErr);
                    }
                }

                // 3. If still not found, conversationId might be a listing ID that needs a conversation started
                if (!currentConversation) {
                    try {
                        const createResponse = await API.post(
                            "/api/chats/conversations",
                            { listingId: Number(conversationId) },
                            { headers }
                        );
                        if (
                            createResponse.data?.success &&
                            createResponse.data?.conversation
                        ) {
                            currentConversation = createResponse.data.conversation;
                        }
                    } catch {
                        // Listing doesn't exist, user is seller, or unauthorized
                    }
                }

                if (!currentConversation) {
                    if (isMounted) setError("Conversation not found.");
                    return;
                }

                // If URL was a listingId or mismatched, silently update URL to the real conversation ID
                if (
                    Number(currentConversation.id) !== Number(conversationId) &&
                    typeof window !== "undefined"
                ) {
                    window.history.replaceState(
                        null,
                        "",
                        `/messages/${currentConversation.id}`
                    );
                }

                // 4. Fetch messages for the verified conversation ID
                const messagesResponse = await API.get(
                    `/api/chats/conversations/${currentConversation.id}/messages`,
                    { headers }
                );

                if (isMounted) {
                    setConversation(currentConversation);
                    setMessages(messagesResponse.data.messages || []);
                }
            } catch (err) {
                console.error("Chat loading error:", err);
                if (isMounted) {
                    setError(
                        err.response?.data?.message || "Unable to load conversation."
                    );
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchChat();

        return () => {
            isMounted = false;
        };
    }, [conversationId, router]);

    const fetchOffers = async () => {
        if (!conversation?.id || !currentUser) return;

        try {
            setOfferLoading(true);

            const token = localStorage.getItem("token");

            const response = await API.get(
                `/api/offers/conversation/${conversation.id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setOffers(response.data.offers || []);
        } catch (error) {
            console.error("Offer fetch error:", error);
        } finally {
            setOfferLoading(false);
        }
    };

    useEffect(() => {
        fetchOffers();
    }, [conversation?.id, currentUser]);

    // Socket.IO real-time connection
    useEffect(() => {
        const activeConversationId = conversation?.id;
        if (!currentUser || !activeConversationId) return;

        const token = localStorage.getItem("token");

        if (!token) return;

        // Authenticate socket connection
        socket.auth = { token };

        const joinConversation = () => {
            socket.emit("join-conversation", activeConversationId);
            socket.emit("get-online-users");
        };

        // Receive new messages
        const handleNewMessage = (newMessage) => {
            if (Number(newMessage?.conversationId) !== Number(activeConversationId)) return;
            setMessages((previous) => {
                const alreadyExists = previous.some(
                    (item) => item.id === newMessage.id
                );

                if (alreadyExists) return previous;

                return [...previous, newMessage];
            });
        };

        // Receive offer updates
        const handleOfferUpdated = (data) => {
            if (!data?.conversationId || Number(data.conversationId) === Number(activeConversationId)) {
                fetchOffers();
            }
        };

        // Track real-time online presence
        const handleOnlineUsers = (onlineUsers) => {
            const ids = (onlineUsers || []).map(Number);
            setOnlineUsersList(ids);
        };

        const handleUserOnline = (userId) => {
            const num = Number(userId);
            setOnlineUsersList((previous) =>
                previous.includes(num) ? previous : [...previous, num]
            );
        };

        const handleUserOffline = (userId) => {
            const num = Number(userId);
            setOnlineUsersList((previous) =>
                previous.filter((id) => id !== num)
            );
        };

        socket.on("connect", joinConversation);
        socket.on("new-message", handleNewMessage);
        socket.on("offer-updated", handleOfferUpdated);
        socket.on("online-users", handleOnlineUsers);
        socket.on("user-online", handleUserOnline);
        socket.on("user-offline", handleUserOffline);

        if (!socket.connected) {
            socket.connect();
        } else {
            joinConversation();
        }

        return () => {
            if (socket.connected) {
                socket.emit("leave-conversation", activeConversationId);
            }

            socket.off("connect", joinConversation);
            socket.off("new-message", handleNewMessage);
            socket.off("offer-updated", handleOfferUpdated);
            socket.off("online-users", handleOnlineUsers);
            socket.off("user-online", handleUserOnline);
            socket.off("user-offline", handleUserOffline);
        };
    }, [conversation?.id, currentUser]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const clearChatImage = () => {
        if (chatImagePreview) URL.revokeObjectURL(chatImagePreview);
        setChatImage(null);
        setChatImagePreview("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const sendMessage = async () => {
        if ((!message.trim() && !chatImage) || sending) return;

        const targetConversationId = conversation?.id || conversationId;

        try {
            const token = localStorage.getItem("token");

            setSending(true);

            let response;
            if (chatImage) {
                const formData = new FormData();
                if (message.trim()) formData.append("content", message.trim());
                formData.append("image", chatImage);
                response = await API.post(
                    `/api/chats/conversations/${targetConversationId}/messages`,
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "multipart/form-data",
                        },
                    }
                );
            } else {
                response = await API.post(
                    `/api/chats/conversations/${targetConversationId}/messages`,
                    { content: message.trim() },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
            }

            setMessages((previous) => {
                const newMessage = response.data.data;

                const alreadyExists = previous.some(
                    (item) => item.id === newMessage.id
                );

                if (alreadyExists) return previous;

                return [...previous, newMessage];
            });

            setMessage("");
            clearChatImage();
        } catch (err) {
            console.error("Send message error:", err);
            alert(
                err.response?.data?.message || "Unable to send message."
            );
        } finally {
            setSending(false);
        }
    };

    const handleOfferAction = async (offerId, action) => {
        try {
            setOfferActionLoading(true);

            const token = localStorage.getItem("token");

            const response = await API.patch(
                `/api/offers/${offerId}/${action}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data?.success) {
                await fetchOffers();

                alert(
                    action === "accept"
                        ? "Offer accepted successfully!"
                        : "Offer rejected successfully!"
                );
            }
        } catch (error) {
            alert(
                error.response?.data?.message || "Unable to update offer."
            );
        } finally {
            setOfferActionLoading(false);
        }
    };
    const handleCounterOffer = async () => {
        if (!counterAmount || Number(counterAmount) <= 0) {
            alert("Please enter a valid counter offer amount.");
            return;
        }

        try {
            setOfferActionLoading(true);

            const token = localStorage.getItem("token");

            const response = await API.post(
                `/api/offers/${counterOfferId}/counter`,
                {
                    amount: Number(counterAmount),
                    message: counterMessage.trim() || undefined,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data?.success) {
                const offersResponse = await API.get(
                    `/api/offers/conversation/${conversation.id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setOffers(offersResponse.data.offers || []);
                setCounterOfferId(null);
                setCounterAmount("");
                setCounterMessage("");

                alert("Counter offer sent successfully!");
            }
        } catch (error) {
            alert(
                error.response?.data?.message || "Unable to send counter offer."
            );
        } finally {
            setOfferActionLoading(false);
        }
    };

    const formatTime = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="messages-state">
                    <Loader2 className="messages-loader" size={30} />
                    <p>Loading conversation...</p>
                </div>
                <Footer />
            </>
        );
    }

    if (error || !conversation || !currentUser) {
        return (
            <>
                <Navbar />
                <div className="messages-state">
                    <p>{error || "Conversation unavailable."}</p>
                    <button onClick={() => router.push("/messages")}>
                        Back to Messages
                    </button>
                </div>
                <Footer />
            </>
        );
    }

    const isBuyer =
        Number(conversation.buyerId) === Number(currentUser.id);

    const otherPerson = isBuyer
        ? conversation.seller
        : conversation.buyer;

    const otherUserId = Number(
        isBuyer ? conversation.sellerId : conversation.buyerId
    );

    const isOtherUserOnline = Boolean(
        otherUserId && onlineUsersList.includes(otherUserId)
    );

    const product = conversation.listing;

    const formatPrice = (price) =>
        price != null
            ? `₹${Number(price).toLocaleString("en-IN")}`
            : "";

    return (
        <>
            <Navbar />

            <main className="conversation-page">
                <div className="conversation-container">

                    <button
                        className="conversation-back"
                        onClick={() => router.push("/messages")}
                    >
                        <ArrowLeft size={18} />
                        Back to Messages
                    </button>

                    <div className="conversation-layout">

                        <section className="conversation-main">

                            <header className="conversation-header">
                                <div className="conversation-user">
                                    <div className="conversation-avatar">
                                        {otherPerson?.name?.charAt(0)?.toUpperCase() || "U"}
                                    </div>

                                    <div>
                                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                            <h2>{otherPerson?.name || "QUBO User"}</h2>
                                            <span className="conversation-role-pill">
                                                {isBuyer ? "Seller" : "Buyer"}
                                            </span>
                                        </div>

                                        <span
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "6px",
                                                fontSize: "12px",
                                                color: isOtherUserOnline ? "#16a34a" : "#888",
                                            }}
                                        >
                                            <span
                                                style={{
                                                    width: "8px",
                                                    height: "8px",
                                                    borderRadius: "50%",
                                                    backgroundColor: isOtherUserOnline ? "#22c55e" : "#888",
                                                }}
                                            />

                                            {isOtherUserOnline ? "Online" : "Offline"}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    className="conversation-more"
                                    aria-label="More options"
                                >
                                    <MoreVertical size={21} />
                                </button>
                            </header>

                            <div className="conversation-product">
                                <div className="conversation-product-placeholder">
                                    <ImageIcon size={30} />
                                </div>

                                <div className="conversation-product-info">
                                    <span>{isBuyer ? "DISCUSSING ABOUT" : "INQUIRY ON YOUR LISTING"}</span>
                                    <h3>{product?.title || "Product"}</h3>
                                    <strong>{formatPrice(product?.price)}</strong>
                                </div>

                                <span className="conversation-active-label">
                                    Active Ad
                                </span>
                            </div>

                            <div className="conversation-chat-area">

                                <div className="conversation-date">
                                    <span>Conversation</span>
                                </div>

                                <div className="conversation-safety">
                                    <ShieldCheck size={15} />
                                    Never share OTPs or payment details with strangers.
                                </div>
                                {offers.length > 0 && (
                                    <div className="conversation-offers">
                                        <h3>Offer History</h3>

                                        {offers.map((offer) => {
                                            const isMyOffer =
                                                Number(offer.createdById) === Number(currentUser.id);

                                            return (
                                                <div className="conversation-offer-card" key={offer.id}>
                                                    <div className="offer-card-header">
                                                        <strong>
                                                            {isMyOffer ? "Your Offer" : "Received Offer"}
                                                        </strong>

                                                        <span className={`offer-status ${offer.status.toLowerCase()}`}>
                                                            {offer.status}
                                                        </span>
                                                    </div>

                                                    <h4>
                                                        {formatPrice(offer.amount)}
                                                    </h4>

                                                    {offer.message && <p>{offer.message}</p>}

                                                    {offer.status === "REJECTED" && offer.rejectionReason && (
                                                        <p style={{ fontSize: "12px", color: "#ff8585", marginTop: "4px" }}>
                                                            {offer.rejectionReason}
                                                        </p>
                                                    )}

                                                    {offer.status === "PENDING" && !isMyOffer && (
                                                        <>
                                                            <div className="offer-actions">
                                                                <button
                                                                    onClick={() => handleOfferAction(offer.id, "accept")}
                                                                    disabled={offerActionLoading}
                                                                >
                                                                    Accept
                                                                </button>

                                                                <button
                                                                    onClick={() => handleOfferAction(offer.id, "reject")}
                                                                    disabled={offerActionLoading}
                                                                >
                                                                    Reject
                                                                </button>

                                                                <button
                                                                    onClick={() => {
                                                                        setCounterOfferId(offer.id);
                                                                        setCounterAmount("");
                                                                        setCounterMessage("");
                                                                    }}
                                                                    disabled={offerActionLoading}
                                                                >
                                                                    Counter
                                                                </button>
                                                            </div>

                                                            {counterOfferId === offer.id && (
                                                                <div className="counter-offer-form">
                                                                    <input
                                                                        type="number"
                                                                        min="1"
                                                                        placeholder="Enter counter amount (₹)"
                                                                        value={counterAmount}
                                                                        onChange={(e) => setCounterAmount(e.target.value)}
                                                                    />

                                                                    <textarea
                                                                        placeholder="Add a message (optional)"
                                                                        value={counterMessage}
                                                                        onChange={(e) => setCounterMessage(e.target.value)}
                                                                    />

                                                                    <button
                                                                        onClick={handleCounterOffer}
                                                                        disabled={offerActionLoading}
                                                                    >
                                                                        {offerActionLoading ? "Sending..." : "Send Counter Offer"}
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setCounterOfferId(null)}
                                                                    >
                                                                        Cancel
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {messages.length === 0 && offers.length === 0 ? (
                                    <div className="messages-state">
                                        <p>No messages yet. Start the conversation!</p>
                                    </div>
                                ) : (
                                    messages.map((item) => {
                                        const isMine =
                                            Number(item.senderId) === Number(currentUser.id);

                                        return (
                                            <div
                                                key={item.id}
                                                className={`conversation-message ${isMine ? "sent" : "received"
                                                    }`}
                                            >
                                                <div className="conversation-message-bubble">
                                                    {item.imageUrl && (
                                                        <a href={item.imageUrl} target="_blank" rel="noreferrer">
                                                            <img
                                                                src={item.imageUrl}
                                                                alt="Chat attachment"
                                                                className="chat-msg-img"
                                                            />
                                                        </a>
                                                    )}
                                                    {item.content && item.content !== "Sent an image" && (
                                                        <p>{item.content}</p>
                                                    )}

                                                    <span>
                                                        {formatTime(item.createdAt)}

                                                        {isMine && (
                                                            <CheckCheck
                                                                size={14}
                                                                color={item.isRead ? "#22c55e" : "currentColor"}
                                                            />
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}

                                <div ref={chatEndRef} />
                            </div>

                            <div className="quick-replies-bar">
                                {(isBuyer
                                    ? [
                                        "Is this still available?",
                                        "What is your final price?",
                                        "Can I inspect it today?",
                                    ]
                                    : [
                                        "Yes, it is still available!",
                                        "Sure, let me know when you'd like to inspect it.",
                                        "Price is slightly negotiable.",
                                    ]
                                ).map((reply) => (
                                    <button
                                        key={reply}
                                        type="button"
                                        className="quick-reply-chip"
                                        onClick={() => setMessage(reply)}
                                    >
                                        {reply}
                                    </button>
                                ))}
                            </div>

                            {chatImagePreview && (
                                <div className="chat-image-preview-bar">
                                    <img src={chatImagePreview} alt="Attachment preview" />
                                    <button type="button" onClick={clearChatImage} aria-label="Remove image">
                                        <X size={15} />
                                    </button>
                                </div>
                            )}

                            <div className="conversation-input">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    style={{ display: "none" }}
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        setChatImage(file);
                                        setChatImagePreview(URL.createObjectURL(file));
                                    }}
                                />

                                <button
                                    type="button"
                                    className="conversation-attach"
                                    aria-label="Attach image"
                                    title="Send a photo"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <Paperclip size={20} />
                                </button>

                                <input
                                    type="text"
                                    placeholder={isBuyer ? "Write a message to seller..." : "Reply to the buyer..."}
                                    value={message}
                                    maxLength={5000}
                                    disabled={sending}
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && !e.shiftKey) {
                                            e.preventDefault();
                                            sendMessage();
                                        }
                                    }}
                                />

                                <button
                                    className="conversation-send"
                                    onClick={sendMessage}
                                    disabled={(!message.trim() && !chatImage) || sending}
                                    aria-label="Send message"
                                >
                                    {sending ? (
                                        <Loader2 size={19} className="messages-loader" />
                                    ) : (
                                        <Send size={19} />
                                    )}
                                </button>
                            </div>

                        </section>

                        <aside className="conversation-sidebar">

                            <div className="conversation-sidebar-card">
                                <span className="conversation-sidebar-label">
                                    {isBuyer ? "PRODUCT & SELLER" : "PRODUCT & BUYER"}
                                </span>

                                {Array.isArray(product?.images) && product.images[0] ? (
                                    <img
                                        src={product.images[0]}
                                        alt={product.title || "Product"}
                                        className="conversation-sidebar-img"
                                    />
                                ) : (
                                    <div className="conversation-product-placeholder sidebar-placeholder">
                                        <ImageIcon size={40} />
                                    </div>
                                )}

                                <h3>{product?.title || "Product"}</h3>
                                <strong>{formatPrice(product?.price)}</strong>

                                <p>
                                    {isBuyer
                                        ? "You're discussing this product with its seller on QUBO."
                                        : "You're discussing this listing with an interested buyer on QUBO."}
                                </p>

                                <div className="conversation-divider" />


                                <div className="conversation-seller-info">
                                    <div className="conversation-avatar">
                                        {otherPerson?.name?.charAt(0)?.toUpperCase() || "U"}
                                    </div>

                                    <div>
                                        <h4>{otherPerson?.name || "QUBO User"}</h4>
                                        <span>{isBuyer ? "QUBO Seller" : "Interested Buyer"}</span>
                                    </div>
                                </div>

                            </div>

                            <div className="conversation-help-card">
                                <ShieldCheck size={23} />
                                <h3>Stay Safe on QUBO</h3>
                                <p>
                                    {isBuyer
                                        ? "Meet in a safe public place. Inspect the product before making payment."
                                        : "Meet in a safe public place. Verify payment before handing over the product."}
                                </p>
                            </div>

                        </aside>

                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
export default function ConversationPage() {
    return (
        <Suspense
            fallback={
                <div className="messages-state">
                    <Loader2 className="messages-loader" size={30} />
                    <p>Loading conversation...</p>
                </div>
            }
        >
            <ConversationContent />
        </Suspense>
    );
}