import { useState } from 'react';

const ContactList = ({ contacts, updateContact, updateCallback }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('firstName');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedContacts, setSelectedContacts] = useState([]);

  // Filter contacts based on search term
  const filteredContacts = contacts.filter(contact =>
    contact.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort contacts
  const sortedContacts = [...filteredContacts].sort((a, b) => {
    const aValue = a[sortBy].toLowerCase();
    const bValue = b[sortBy].toLowerCase();
    
    if (sortOrder === 'asc') {
      return aValue.localeCompare(bValue);
    } else {
      return bValue.localeCompare(aValue);
    }
  });

  // Handle delete contact
  const handleDelete = async (contactId) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        const response = await fetch(`http://127.0.0.1:5000/delete_contact/${contactId}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          updateCallback();
        } else {
          const data = await response.json();
          alert(data.message || 'Failed to delete contact');
        }
      } catch (error) {
        console.error('Error deleting contact:', error);
        alert('Failed to delete contact');
      }
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedContacts.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedContacts.length} contacts?`)) {
      try {
        const deletePromises = selectedContacts.map(id =>
          fetch(`http://127.0.0.1:5000/delete_contact/${id}`, { method: 'DELETE' })
        );
        
        await Promise.all(deletePromises);
        setSelectedContacts([]);
        updateCallback();
      } catch (error) {
        console.error('Error deleting contacts:', error);
        alert('Failed to delete some contacts');
      }
    }
  };

  // Handle select contact
  const handleSelectContact = (contactId) => {
    setSelectedContacts(prev =>
      prev.includes(contactId)
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectedContacts.length === sortedContacts.length) {
      setSelectedContacts([]);
    } else {
      setSelectedContacts(sortedContacts.map(contact => contact.id));
    }
  };

  // Generate avatar initials
  const getInitials = (firstName, lastName) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <div className="contacts-page">
      <div className="contacts-header">
        <h1 className="page-title">My Contacts</h1>
        <p className="page-subtitle">Manage your contact information</p>
      </div>

      <div className="contacts-toolbar">
        <div className="search-section">
          <div className="search-box">
            <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="sort-section">
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="firstName">Sort by First Name</option>
            <option value="lastName">Sort by Last Name</option>
            <option value="email">Sort by Email</option>
          </select>
          
          <button 
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="sort-order-btn"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>

        {selectedContacts.length > 0 && (
          <div className="bulk-actions">
            <span className="selected-count">{selectedContacts.length} selected</span>
            <button onClick={handleBulkDelete} className="bulk-delete-btn">
              Delete Selected
            </button>
          </div>
        )}
      </div>

      <div className="contacts-stats">
        <span className="stats-text">
          Showing {sortedContacts.length} of {contacts.length} contacts
        </span>
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')} 
            className="clear-search-btn"
          >
            Clear search
          </button>
        )}
      </div>

      {sortedContacts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No contacts found</h3>
          <p>
            {contacts.length === 0 
              ? "Start by adding your first contact"
              : "Try adjusting your search terms"
            }
          </p>
        </div>
      ) : (
        <div className="contacts-grid">
          <div className="select-all-card">
            <label className="select-all-label">
              <input
                type="checkbox"
                checked={selectedContacts.length === sortedContacts.length}
                onChange={handleSelectAll}
                className="select-checkbox"
              />
              Select All
            </label>
          </div>
          
          {sortedContacts.map((contact) => (
            <div 
              key={contact.id} 
              className={`contact-card ${selectedContacts.includes(contact.id) ? 'selected' : ''}`}
            >
              <div className="contact-select">
                <input
                  type="checkbox"
                  checked={selectedContacts.includes(contact.id)}
                  onChange={() => handleSelectContact(contact.id)}
                  className="select-checkbox"
                />
              </div>
              
              <div className="contact-avatar">
                <div className="avatar-circle">
                  {getInitials(contact.firstName, contact.lastName)}
                </div>
              </div>
              
              <div className="contact-info">
                <h3 className="contact-name">
                  {contact.firstName} {contact.lastName}
                </h3>
                <a href={`mailto:${contact.email}`} className="contact-email">
                  {contact.email}
                </a>
              </div>
              
              <div className="contact-actions">
                <button 
                  onClick={() => updateContact(contact)}
                  className="edit-btn"
                  title="Edit contact"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                  </svg>
                  Edit
                </button>
                <button 
                  onClick={() => handleDelete(contact.id)}
                  className="delete-btn"
                  title="Delete contact"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <polyline points="3,6 5,6 21,6"></polyline>
                    <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
                  </svg>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContactList;