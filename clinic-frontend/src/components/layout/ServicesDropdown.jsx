import { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import styles from './ServicesDropdown.module.css';

export default function ServicesDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleOpen = () => setIsOpen(!isOpen);

    return (
        <div
            className={styles.dropdownContainer}
            ref={dropdownRef}
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
        >
            <div className={styles.trigger} onClick={toggleOpen}>
                <span style={{ fontWeight: 600 }}>Services</span>
                <ChevronDown size={14} style={{ marginLeft: '4px', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </div>

            {isOpen && (
                <div className={styles.dropdownMenu}>
                    <div className={styles.grid}>

                        {/* Column 1: Healthcare Services */}
                        <div className={styles.column}>
                            <h3 className={styles.columnTitle}>HEALTHCARE SERVICES</h3>
                            <ul className={styles.list}>
                                <li className={styles.listItem}>
                                    24-Hr Services <ChevronRight size={14} className={styles.chevron} />
                                </li>
                                <li className={styles.listItem}>
                                    Other Healthcare Services <ChevronRight size={14} className={styles.chevron} />
                                </li>
                            </ul>
                        </div>

                        {/* Column 2: Health & Wellness */}
                        <div className={styles.column}>
                            <h3 className={styles.columnTitle}>HEALTH & WELLNESS</h3>
                            <ul className={styles.list}>
                                <li className={styles.listItem}>Amazing care – Ambulance & Home Health Service</li>
                                <li className={styles.listItem}>Antenatal Classes</li>
                                <li className={styles.listItem}>Diabetes Care</li>
                                <li className={styles.listItem}>Mindfulness Centre</li>
                                <li className={styles.listItem}>Mobile Laboratory & ECG</li>
                                <li className={styles.listItem}>Vaccination Centre</li>
                                <li className={styles.listItem}>Sleep Study, Sleep Apnoea Tests</li>
                                <li className={styles.listItem}>Wellness Centres</li>
                                <li className={styles.listItem}>Community Wellness</li>
                            </ul>
                        </div>

                        {/* Column 3: Facilities & Amenities */}
                        <div className={styles.column}>
                            <h3 className={styles.columnTitle}>FACILITIES & AMENITIES</h3>
                            <ul className={styles.list}>
                                <li className={styles.listItem}>Parking</li>
                                <li className={styles.listItem}>Free WiFi</li>
                                <li className={styles.listItem}>Food courts/cafeterias</li>
                            </ul>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
}
