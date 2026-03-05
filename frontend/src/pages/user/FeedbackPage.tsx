import { useState } from "react";
import { Send, MessageSquare, ThumbsUp, Lightbulb } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function FeedbackPage() {
    const [rating, setRating] = useState<number | null>(null);
    const [feedbackType, setFeedbackType] = useState<"bug" | "idea" | "other" | null>(null);
    const [comment, setComment] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!feedbackType || rating === null || !comment.trim()) return;

        // Simulate API call
        setTimeout(() => setSubmitted(true), 600);
    };

    return (
        <div className="page-container glass fade-in" style={{
            maxWidth: 800,
            margin: "0 auto",
            padding: 40,
            animation: "fadeIn 0.3s ease-out"
        }}>
            <header style={{ marginBottom: 40, textAlign: "center" }}>
                <div style={{
                    width: 50, height: 50, borderRadius: 12,
                    background: "rgba(0,131,201,0.1)", border: "1px solid rgba(0,131,201,0.3)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 16px"
                }}>
                    <MessageSquare size={24} color="#0083C9" />
                </div>
                <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 8 }}>We value your feedback</h1>
                <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>Help us improve TAI Sales_AI for you and your team.</p>
            </header>

            <AnimatePresence mode="wait">
                {submitted ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="card glass"
                        style={{ textAlign: "center", padding: 60, border: "1px solid rgba(16,185,129,0.3)", background: "rgba(16,185,129,0.05)" }}
                    >
                        <div style={{
                            width: 60, height: 60, borderRadius: "50%", background: "#10b981",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            margin: "0 auto 20px"
                        }}>
                            <ThumbsUp size={28} color="#fff" />
                        </div>
                        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 12 }}>Thank you!</h2>
                        <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>Your feedback has been submitted successfully. Our team will review it shortly.</p>
                        <button className="btn-primary" onClick={() => {
                            setSubmitted(false);
                            setComment("");
                            setRating(null);
                            setFeedbackType(null);
                        }}>Submit another response</button>
                    </motion.div>
                ) : (
                    <motion.form
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        onSubmit={handleSubmit}
                        className="card glass"
                        style={{ display: "flex", flexDirection: "column", gap: 30 }}
                    >
                        {/* Rating */}
                        <div>
                            <label style={{ display: "block", marginBottom: 12, fontWeight: 600 }}>How would you rate your recent experience?</label>
                            <div style={{ display: "flex", gap: 12 }}>
                                {[1, 2, 3, 4, 5].map(num => (
                                    <button
                                        key={num}
                                        type="button"
                                        onClick={() => setRating(num)}
                                        style={{
                                            flex: 1, height: 50, borderRadius: 8, fontSize: "1.2rem", fontWeight: 700,
                                            background: rating === num ? "#0083C9" : "rgba(255,255,255,0.03)",
                                            color: rating === num ? "#fff" : "var(--text-primary)",
                                            border: `1px solid ${rating === num ? "#0083C9" : "var(--border)"}`,
                                            transition: "all 0.2s"
                                        }}
                                    >
                                        {num}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Type */}
                        <div>
                            <label style={{ display: "block", marginBottom: 12, fontWeight: 600 }}>What is this regarding?</label>
                            <div style={{ display: "flex", gap: 12 }}>
                                {[
                                    { value: "bug", label: "Report a Bug", icon: <MessageSquare size={16} /> },
                                    { value: "idea", label: "Suggest an Idea", icon: <Lightbulb size={16} /> },
                                    { value: "other", label: "Other", icon: <MessageSquare size={16} /> }
                                ].map(type => (
                                    <button
                                        key={type.value}
                                        type="button"
                                        onClick={() => setFeedbackType(type.value as any)}
                                        style={{
                                            flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                                            padding: "12px 16px", borderRadius: 8, fontSize: "0.9rem",
                                            background: feedbackType === type.value ? "rgba(0,131,201,0.15)" : "rgba(255,255,255,0.03)",
                                            color: feedbackType === type.value ? "#0083C9" : "var(--text-secondary)",
                                            border: `1px solid ${feedbackType === type.value ? "rgba(0,131,201,0.5)" : "var(--border)"}`,
                                            transition: "all 0.2s"
                                        }}
                                    >
                                        {type.icon} {type.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Comment */}
                        <div>
                            <label style={{ display: "block", marginBottom: 12, fontWeight: 600 }}>Please elaborate</label>
                            <textarea
                                value={comment}
                                onChange={e => setComment(e.target.value)}
                                placeholder="Tell us more about what happened or what you'd like to see..."
                                style={{
                                    width: "100%", height: 120, padding: 16, borderRadius: 8,
                                    background: "rgba(0,0,0,0.2)", border: "1px solid var(--border)",
                                    color: "var(--text-primary)", fontFamily: "inherit", resize: "vertical"
                                }}
                            />
                        </div>

                        {/* Submit */}
                        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={!feedbackType || rating === null || !comment.trim()}
                                style={{
                                    opacity: (!feedbackType || rating === null || !comment.trim()) ? 0.5 : 1,
                                    gap: 8, padding: "0 24px", height: 44
                                }}
                            >
                                Submit Feedback <Send size={16} />
                            </button>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>
        </div>
    );
}
