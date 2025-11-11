import { useState } from "react";

const ContactForm = ({ existingContact = {}, updateCallback }) => {
    const [firstName, setFirstName] = useState(existingContact.firstName || "");
    const [lastName, setLastName] = useState(existingContact.lastName || "");
    const [email, setEmail] = useState(existingContact.email || "");

    const updating = Object.entries(existingContact).length !== 0

    const onSubmit = async (e) => {
        e.preventDefault()

        const data = {
            firstName,
            lastName,
            email
        }
        const url = "http://127.0.0.1:5000/" + (updating ? `update_contact/${existingContact.id}` : "create_contact")
        const options = {
            method: updating ? "PATCH" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        }
        const response = await fetch(url, options)
        if (response.status !== 201 && response.status !== 200) {
            const data = await response.json()
            alert(data.message)
        } else {
            updateCallback()
        }
    }

    return (
        <form className="contact-form" onSubmit={onSubmit}>
            <header className="cf-header">
                <h2 className="cf-title">
                    {updating ? "Edit Contact" : "Add New Contact"}
                </h2>
                <p className="cf-subtitle">
                    {updating ? "Update contact information" : "Fill in the details to add a new contact"}
                </p>
            </header>

            <div className="cf-row">
                <div className="cf-group">
                    <label htmlFor="firstName" className="cf-label">First name</label>
                    <input
                        className="cf-input"
                        type="text"
                        id="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                    />
                </div>

                <div className="cf-group">
                    <label htmlFor="lastName" className="cf-label">Last name</label>
                    <input
                        className="cf-input"
                        type="text"
                        id="lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                    />
                </div>
            </div>

            <div className="cf-group">
                <label htmlFor="email" className="cf-label">Email</label>
                <input
                    className="cf-input"
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
            </div>

            <button type="submit" className="cf-submit">
                {updating ? "Update Contact" : "Add Contact"}
            </button>
        </form>
    );
};

export default ContactForm;