
import React, { useState } from "react";
import "./MenuGrid.css";

const MenuGrid = ({ menuItems, onAddItemToOrder }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = [
    "All",
    ...new Set(menuItems.map((item) => item.category)),
  ];

  const filteredMenuItems = menuItems.filter(
    (item) =>
      (activeCategory === "All" || item.category === activeCategory) &&
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="menu-grid">
      <div className="search-and-filter">
        <input
          type="text"
          placeholder="Search menu..."
          className="menu-search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={`filter-button ${activeCategory === category ? "active" : ""}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>
      <div className="menu-items-grid">
        {filteredMenuItems.map((item) => (
          <div key={item.id} className="menu-item-card">
            <div className="item-info">
                <h3 className="item-name">{item.name}</h3>
                <p className="item-category">{item.category}</p>
                <p className="item-price">₹{item.price.toFixed(2)}</p>
            </div>
            <button className="add-button" onClick={() => onAddItemToOrder(item.name)}>
              Add
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MenuGrid;
