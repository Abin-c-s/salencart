"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import API from "@/lib/api";
import { MessageCircle, Search, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function MessagesPage() {
  const router = useRouter();

  const [authenticated, setAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    // 1. If JWT token is missing, redirect to login with returnTo=/messages
    if (!token) {
      router.replace(`/login?returnTo=${encodeURIComponent("/messages")}`);
      return;
    }

    setAuthenticated(true);

    // 2. Load the current user from localStorage
    let parsedUser = null;
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        parsedUser = JSON.parse(savedUser);
        setCurrentUser(parsedUser);
      } catch {
        localStorage.removeItem("user");
      }
    }

    const fetchConversations = async () => {
      setLoading(true);
      setError("");

      try {
        let loggedInUser = parsedUser;

        // If user wasn't cached in localStorage, load from /api/users/profile
        if (!loggedInUser || !loggedInUser.id) {
          try {
            const profileRes = await API.get("/api/users/profile", {
              headers: { Authorization: `Bearer ${token}` },
            });

            if (profileRes.data?.success && profileRes.data?.user) {
              loggedInUser = profileRes.data.user;
              setCurrentUser(loggedInUser);
              localStorage.setItem("user", JSON.stringify(loggedInUser));
            } else {
              setError("Failed to load user profile. Please login again.");
              setLoading(false);
              return;
            }
          } catch (profileErr) {
            console.error("Profile load error:", profileErr);
            if (profileErr.response?.status === 401) {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              router.replace(`/login?returnTo=${encodeURIComponent("/messages")}`);
              return;
            }
            setError(
              profileErr.response?.data?.message || "Failed to load user profile. Please login again."
            );
            setLoading(false);
            return;
          }
        }

        const response = await API.get("/api/chats/conversations", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setConversations(response.data.conversations || []);
      } catch (err) {
        console.error("Inbox error:", err);

        // Handle expired or invalid JWT (401)
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.replace(`/login?returnTo=${encodeURIComponent("/messages")}`);
          return;
        }

        // Preserve actual API error message
        setError(
          err.response?.data?.message || "Unable to load conversations. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [router]);

  // Loading state during auth check / redirect
  if (!authenticated) {
    return (
      <>
        <Navbar />
        <main className="messages-page">
          <div
            className="messages-container"
            style={{ padding: "80px 0", textAlign: "center" }}
          >
            <div className="messages-state">
              <Loader2 className="messages-loader" size={28} />
              <p>Checking authentication and redirecting to login...</p>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Ensure current user is loaded before filtering
  const userId = Number(currentUser?.id || 0);

  const filteredConversations = (!currentUser || loading)
    ? []
    : conversations.filter((conversation) => {
        const isBuyer = Number(conversation.buyerId) === userId;
        const otherPerson = isBuyer ? conversation.seller : conversation.buyer;

        return (
          otherPerson?.name?.toLowerCase().includes(search.toLowerCase()) ||
          conversation.listing?.title?.toLowerCase().includes(search.toLowerCase())
        );
      });

  return (
    <>
      <Navbar />
      <main className="messages-page">
        <div className="messages-container">
          <div className="messages-heading">
            <div>
              <h1>Messages & Chats</h1>
              <p>Manage your product conversations and customer inquiries.</p>
            </div>

            <div className="messages-count">
              <MessageCircle size={18} />
              <span>{conversations.length} Chats</span>
            </div>
          </div>

          <div className="messages-inbox">
            <div className="messages-search">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search conversations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <div className="messages-state">
                <Loader2 className="messages-loader" size={28} />
                <p>Loading your conversations...</p>
              </div>
            ) : error ? (
              <div className="messages-state">
                <MessageCircle size={35} />
                <p>{error}</p>
                {error.toLowerCase().includes("login") && (
                  <Link href={`/login?returnTo=${encodeURIComponent("/messages")}`}>
                    Login to QUBO
                  </Link>
                )}
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="messages-state">
                <MessageCircle size={45} />
                <h3>No conversations yet</h3>
                <p>
                  Connect with buyers and sellers about product listings on QUBO.
                </p>
                <Link href="/explore">Explore Listings</Link>
              </div>
            ) : (
              <div className="messages-list">
                {filteredConversations.map((conversation) => {
                  const isBuyer = Number(conversation.buyerId) === userId;
                  const otherPerson = isBuyer
                    ? conversation.seller
                    : conversation.buyer;
                  const otherRole = isBuyer ? "Seller" : "Buyer";
                  const lastMessage = conversation.lastMessage;

                  return (
                    <Link
                      href={`/messages/${conversation.id}`}
                      className="message-conversation"
                      key={conversation.id}
                    >
                      <div className="message-avatar">
                        {otherPerson?.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      <div className="message-conversation-info">
                        <div className="message-conversation-top">
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            <h3>{otherPerson?.name || "QUBO User"}</h3>
                            <span className="conversation-role-pill">
                              {otherRole}
                            </span>
                          </div>
                          {conversation.unreadCount > 0 && (
                            <span className="message-unread">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>

                        <p className="message-product">
                          {isBuyer ? "Listing: " : "Your Listing: "}
                          {conversation.listing?.title}
                        </p>

                        <p className="message-last">
                          {lastMessage?.content || "Start a conversation"}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}