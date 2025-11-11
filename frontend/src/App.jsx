import { useState, useEffect } from "react";
import ContactList from "./ContactList";
import "./App.css";
import ContactForm from "./ContactForm";

function App() {
  const [contacts, setContacts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentContact, setCurrentContact] = useState({})

  useEffect(() => {
    fetchContacts()
  }, []);

  const fetchContacts = async () => {
    const response = await fetch("http://127.0.0.1:5000/contacts");
    const data = await response.json();
    setContacts(data.contacts);
  };

  const closeModal = () => {
    setIsModalOpen(false)
    setCurrentContact({})
  }

  const openCreateModal = () => {
    if (!isModalOpen) setIsModalOpen(true)
  }

  const openEditModal = (contact) => {
    if (isModalOpen) return
    setCurrentContact(contact)
    setIsModalOpen(true)
  }

  const onUpdate = () => {
    closeModal()
    fetchContacts()
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <nav className="app-nav">
          <div className="app-logo">📇 ContactHub</div>
          <button onClick={openCreateModal} className="create-contact-btn">
            <span>+ Add Contact</span>
          </button>
        </nav>
      </header>
      
      <main>
        <ContactList 
          contacts={contacts} 
          updateContact={openEditModal} 
          updateCallback={onUpdate} 
        />
      </main>
      
      {isModalOpen && (
        <div className="modal" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button 
              className="cf-close" 
              onClick={closeModal}
              aria-label="Close modal"
            >
              ×
            </button>
            <ContactForm 
              existingContact={currentContact} 
              updateCallback={onUpdate} 
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;