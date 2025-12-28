
import React, { useState } from 'react';
import './MenuGrid.css';

const MenuGrid = ({ menuItems, onAddItemToOrder }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const categories = ['All', ...new Set(menuItems.map(item => item.category))];

    const filteredMenuItems = menuItems.filter(item => {
        const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
        const matchesSearchTerm = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearchTerm;
    });

    return (
        <div className="menu-grid-wrapper">
            <div className="menu-filters">
                <input 
                    type="text" 
                    placeholder="Search menu..." 
                    className="search-bar" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="category-filters">
                    {categories.map(category => (
                        <button 
                            key={category}
                            className={`category-button ${selectedCategory === category ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </div>
            <div className="menu-grid">
                {filteredMenuItems.map(item => (
                    <div key={item.id} className="menu-item-card">
                        <div className="menu-item-info">
                            <span className={`food-type-icon ${item.foodType === 'Veg' ? 'veg' : 'non-veg'}`}></span>
                            <h4 className="menu-item-name">{item.name}</h4>
                            <p className="menu-item-category">{item.category}</p>
                            <p className="menu-item-price">₹{item.price.toFixed(2)}</p>
                        </div>
                        <button className="add-button" onClick={() => onAddItemToOrder(item.name)}>+</button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MenuGrid;
