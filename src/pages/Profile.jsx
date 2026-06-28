import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Globe, DollarSign, Shield, LogOut, Sun, Moon, Check, Edit2 } from 'lucide-react';
import DefaultAvatar from '../components/DefaultAvatar';

const Profile = ({ user, onUpdateUser, isDarkMode, onToggleDarkMode }) => {
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    email: "",
    phone: "",
    currency: "INR",
    budgetLimit: 0
});
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  useEffect(() => {

    const loggedUser = JSON.parse(localStorage.getItem("user"));

    if(loggedUser){

        setFormData({

            id: loggedUser.id,

            name: loggedUser.fullName,

            email: loggedUser.email,

            phone: loggedUser.phone || "",

            currency: loggedUser.currency || "INR",

            budgetLimit: loggedUser.budgetLimit || 0

        });

    }

}, []);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const handleSubmit = async (e) => {

    e.preventDefault();

    try{

        const response = await fetch(
            "http://localhost:5000/api/auth/update-profile",
            {

                method:"PUT",

                headers:{
                    "Content-Type":"application/json"
                },

                body:JSON.stringify({

                    id:formData.id,

                    fullName:formData.name,

                    phone:formData.phone,

                    currency:formData.currency,

                    budgetLimit:formData.budgetLimit

                })

            }
        );

        const data = await response.json();

        if(!response.ok){

            throw new Error(data.message);

        }

        localStorage.setItem("user",JSON.stringify({

            ...JSON.parse(localStorage.getItem("user")),

            fullName:formData.name,

            phone:formData.phone,

            currency:formData.currency,

            budgetLimit:formData.budgetLimit

        }));

        setIsEditing(false);

        setSaveSuccess(true);

        setTimeout(()=>setSaveSuccess(false),3000);

    }

    catch(err){

        alert(err.message);

    }

};
  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to log out?");
    if (confirmLogout) {
      alert("Demo Logout: Session cleared. (In a real app, this redirects to login page.)");
    }
  };
  return (
    <div className="profile-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Profile Settings</h2>
          <p className="page-subtitle">Manage your personal credentials, workspace preferences, and application settings.</p>
        </div>
      </div>
      {saveSuccess && (
        <div className="toast-success">
          <Check size={18} />
          Profile updated successfully!
        </div>
      )}
      <div className="profile-layout-grid">
        {/* Left Side: Avatar Card & Theme Actions */}
        <div className="profile-sidebar-card">
          <div className="profile-avatar-wrapper">
            {formData.avatar ? (
              <img 
                src={formData.avatar} 
                alt="User Avatar" 
                className="profile-avatar-large" 
              />
            ) : (
              <DefaultAvatar className="profile-avatar-large" />
            )}
            <button className="edit-avatar-badge" title="Change Avatar (Mock)">
              <Edit2 size={14} />
            </button>
          </div>
          
          <div className="profile-summary">
            <h3>{formData.name}</h3>
            <p className="summary-email">{formData.email}</p>
            <span className="premium-badge">Premium User</span>
          </div>
          <div className="preferences-section">
            <h4 className="preferences-title">App Preferences</h4>
            
            {/* Dark Mode Toggle */}
            <div className="preference-item">
              <div className="pref-info">
                {isDarkMode ? <Moon size={18} className="pref-icon" /> : <Sun size={18} className="pref-icon" />}
                <div className="pref-text">
                  <span className="pref-name">Dark Mode</span>
                  <span className="pref-desc">Optimize interface for low-light</span>
                </div>
              </div>
              <label className="switch">
                <input 
                  type="checkbox" 
                  checked={isDarkMode} 
                  onChange={onToggleDarkMode} 
                />
                <span className="slider round"></span>
              </label>
            </div>
            {/* Account Security Mock */}
            <div className="preference-item">
              <div className="pref-info">
                <Shield size={18} className="pref-icon" />
                <div className="pref-text">
                  <span className="pref-name">Two-Factor Auth</span>
                  <span className="pref-desc">Secure account access</span>
                </div>
              </div>
              <label className="switch">
                <input type="checkbox" defaultChecked />
                <span className="slider round"></span>
              </label>
            </div>
          </div>
          {/* Logout Button */}
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={18} />
            Logout Account
          </button>
        </div>
        {/* Right Side: Information Form */}
        <div className="profile-form-card">
          <div className="form-card-header">
            <h3>Personal Information</h3>
            {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)} 
                className="edit-toggle-btn"
              >
                <Edit2 size={16} />
                Edit Profile
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit} className="profile-form">
            <div className="form-grid">
              
              <div className="form-group">
                <label>
                  <User size={14} />
                  Full Name
                </label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>
              <div className="form-group">
                <label>
                  <Mail size={14} />
                  Email Address
                </label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>
              <div className="form-group">
                <label>
                  <Phone size={14} />
                  Phone Number
                </label>
                <input 
                  type="text" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
              <div className="form-group">
                <label>
                  <Globe size={14} />
                  Preferred Currency
                </label>
                <select 
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  disabled={!isEditing}
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="JPY">JPY (¥)</option>
                </select>
              </div>
              <div className="form-group form-full-width">
                <label>
                  <DollarSign size={14} />
                  Monthly Spending Budget Limit ($)
                </label>
                <input 
                  type="number" 
                  name="budgetLimit"
                  value={formData.budgetLimit}
                  onChange={handleChange}
                  disabled={!isEditing}
                  min="0"
                />
                <span className="input-helper">Used by FinAI to compute budget limits and savings goals.</span>
              </div>
            </div>
            {isEditing && (
              <div className="form-actions">
                <button 
                  type="button" 
                  onClick={() => {

    const loggedUser = JSON.parse(localStorage.getItem("user"));

    setFormData({

        id: loggedUser.id,

        name: loggedUser.fullName,

        email: loggedUser.email,

        phone: loggedUser.phone || "",

        currency: loggedUser.currency || "INR",

        budgetLimit: loggedUser.budgetLimit || 0

    });

    setIsEditing(false);

}}
                  className="cancel-btn"
                >
                  Cancel
                </button>
                <button type="submit" className="save-btn">
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
export default Profile;