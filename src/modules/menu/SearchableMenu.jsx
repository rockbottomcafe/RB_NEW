
import React, { useState } from 'react';
import './SearchableMenu.css';

const SearchableMenu = ({ menuItems, onAddItemToOrder, categories, activeTab, setActiveTab }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredItems = menuItems.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="menu-grid-container">
            <div className="menu-controls">
              <div className="menu-search">
                  <input 
                      type="text" 
                      placeholder="Search menu..." 
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                  />
              </div>
              <div className="menu-tabs">
                  {categories.map(category => (
                      <button 
                          key={category}
                          className={`menu-tab ${activeTab === category ? 'active' : ''}`}
                          onClick={() => setActiveTab(category)}
                      >
                          {category.charAt(0).toUpperCase() + category.slice(1)}
                      </button>
                  ))}
              </div>
            </div>
            <div className="menu-grid">
                {filteredItems.map(item => (
                    <div key={item.id} className="menu-item-card">
                        <div>
                            <div className="item-header">
                                <h4 className="item-name">{item.name}</h4>
                                <span className={`food-type-indicator ${item.foodType && item.foodType.toLowerCase()}`}></span>
                            </div>
                            <div className="item-details">
                                <p className="item-price">₹{item.price.toFixed(2)}</p>
                                <p className="item-category">{item.category}</p>
                            </div>
                        </div>
                        <button className="add-to-order-button" onClick={() => onAddItemToOrder(item.name)}>
                            Add
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SearchableMenu;
