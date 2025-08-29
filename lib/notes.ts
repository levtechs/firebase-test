// In your notes.ts or similar file
import { db } from "./firebase";
import { collection, doc, setDoc, deleteDoc, onSnapshot, QuerySnapshot } from "firebase/firestore";

export type Note = {
    id: string;
    title: string;
    content: string;
};

// Modified to use onSnapshot and return an unsubscribe function
export function subscribeToNotes(uid: string, callback: (notes: Note[]) => void) {
    const notesCol = collection(db, "users", uid, "notes");
    const unsubscribe = onSnapshot(notesCol, (snapshot: QuerySnapshot) => {
        const notes = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        } as Note));
        callback(notes);
    });
    return unsubscribe; // Return this to clean up the listener later
}

// saveNote and deleteNote remain largely the same
export async function saveNote(uid: string, note: Note) {
    const noteRef = doc(db, "users", uid, "notes", note.id);
    await setDoc(noteRef, { title: note.title, content: note.content }, { merge: true });
}

export async function deleteNote(uid: string, noteId: string) {
    const noteRef = doc(db, "users", uid, "notes", noteId);
    await deleteDoc(noteRef);
}
