"use client";

import { useAuth } from "@/lib/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import Link from "next/link";
import { useEffect, useState } from "react";
import { subscribeToNotes, saveNote, deleteNote, Note } from "@/lib/notes";
import { v4 as uuidv4 } from "uuid";

export default function HomePage() {
    const { user, loading } = useAuth();
    const [notes, setNotes] = useState<Note[]>([]);
    const [newTitle, setNewTitle] = useState("");
    const [newContent, setNewContent] = useState("");

    useEffect(() => {
        if (!user) {
            setNotes([]);
            return;
        }

        const unsubscribe = subscribeToNotes(user.uid, (fetchedNotes) => {
            setNotes(fetchedNotes);
        });

        return () => unsubscribe();
    }, [user]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen">
                <p className="text-xl">Loading authentication...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center h-screen p-4 text-center">
                <p className="text-2xl font-semibold mb-4">You are not logged in.</p>
                <p className="text-lg mb-6">Please log in to manage your notes.</p>
                <Link href="/login" className="bg-blue-600 text-white px-6 py-3 rounded-lg text-lg hover:bg-blue-700 transition-colors duration-200 shadow-md">
                    Go to Login Page
                </Link>
            </div>
        );
    }

    async function handleAddNote() {
        if (!user) return; // exit early if no user

        if (!newTitle.trim()) {
            alert("Note title cannot be empty!");
            return;
        }
        const note: Note = { id: uuidv4(), title: newTitle.trim(), content: newContent.trim() };
        await saveNote(user.uid, note);
        setNewTitle("");
        setNewContent("");
    }

    async function handleDelete(noteId: string) {
        if (!user) return;
        if (confirm("Are you sure you want to delete this note?")) {
            await deleteNote(user.uid, noteId);
        }
    }

    async function handleEdit(note: Note) {
        if (!user) return;
        const newTitlePrompt = prompt("Edit Title:", note.title);
        const newContentPrompt = prompt("Edit Content:", note.content);

        if (newTitlePrompt !== null || newContentPrompt !== null) {
            const updatedNote = {
                ...note,
                title: newTitlePrompt !== null ? newTitlePrompt.trim() : note.title,
                content: newContentPrompt !== null ? newContentPrompt.trim() : note.content,
            };
            await saveNote(user.uid, updatedNote);
        }
    }


    return (
        <div className="p-6 max-w-4xl mx-auto bg-white shadow-lg rounded-lg my-8">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-4">
                Welcome, {user.email}!
            </h1>
            <button
                onClick={() => signOut(auth)}
                className="bg-red-600 text-white px-5 py-2 rounded-md text-lg hover:bg-red-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 mb-8 shadow"
            >
                Logout
            </button>

            <h2 className="text-2xl font-bold text-gray-800 mb-5">Your Notes</h2>
            {notes.length === 0 ? (
                <p className="text-gray-600 text-lg italic mb-6">
                    You don't have any notes yet. Start by adding one below!
                </p>
            ) : (
                <ul className="space-y-6 mb-8">
                    {notes.map((note) => (
                        <li
                            key={note.id}
                            className="border border-gray-200 rounded-lg p-5 bg-gray-50 hover:bg-gray-100 transition-all duration-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-sm"
                        >
                            <div>
                                <strong className="text-xl font-semibold text-blue-700 block mb-1">
                                    {note.title}
                                </strong>
                                <p className="text-gray-700 text-base leading-relaxed">
                                    {note.content}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-3 mt-3 sm:mt-0">
                                <button
                                    onClick={() => handleEdit(note)}
                                    className="text-blue-600 hover:text-blue-800 font-medium text-md py-1 px-3 rounded border border-blue-500 hover:border-blue-700 transition-colors duration-200"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(note.id)}
                                    className="text-red-600 hover:text-red-800 font-medium text-md py-1 px-3 rounded border border-red-500 hover:border-red-700 transition-colors duration-200"
                                >
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <h2 className="text-2xl font-bold text-gray-800 mb-5">Add New Note</h2>
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
                <input
                    type="text"
                    placeholder="Note Title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    // --- CHANGED: Added bg-gray-800, text-white, border-gray-700 for dark input box ---
                    className="border border-gray-700 p-3 rounded-md text-lg flex-grow focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 bg-gray-800 text-white"
                />
                <input
                    type="text"
                    placeholder="Note Content (optional)"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    // --- CHANGED: Added bg-gray-800, text-white, border-gray-700 for dark input box ---
                    className="border border-gray-700 p-3 rounded-md text-lg flex-grow focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 bg-gray-800 text-white"
                />
            </div>
            <button
                onClick={handleAddNote}
                className="bg-green-600 text-white px-6 py-3 rounded-md text-lg hover:bg-green-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 w-full sm:w-auto shadow"
            >
                Add Note
            </button>
        </div>
    );
}
