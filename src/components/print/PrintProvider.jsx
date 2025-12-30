
import React, { useState, useRef, useImperativeHandle, forwardRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

const PrintProvider = forwardRef(({ children }, ref) => {
    const [contentToPrint, setContentToPrint] = useState(null);
    const iframeRef = useRef();
    const [isIframeLoaded, setIframeLoaded] = useState(false);

    useImperativeHandle(ref, () => ({
        print: (content, onAfterPrint, cssStrings = []) => {
            setContentToPrint({ content, onAfterPrint, cssStrings });
        }
    }));

    useEffect(() => {
        const iframe = iframeRef.current;
        if (isIframeLoaded && contentToPrint && iframe) {
            const doc = iframe.contentDocument;
            const printWindow = iframe.contentWindow;

            // Reset iframe content and inject styles
            doc.open();
            doc.write('<html><head></head><body></body></html>');
            doc.close();

            contentToPrint.cssStrings.forEach(cssString => {
                const styleEl = doc.createElement('style');
                styleEl.textContent = cssString;
                doc.head.appendChild(styleEl);
            });
            
            const handlePrint = () => {
                printWindow.focus();
                printWindow.print();
                if (contentToPrint.onAfterPrint) {
                    contentToPrint.onAfterPrint();
                }
                setContentToPrint(null);
            };

            // Render the component into the iframe
            const printRoot = doc.body;
            createPortal(contentToPrint.content, printRoot);

            // Short delay to ensure React portal has rendered
            setTimeout(() => {
                const images = doc.getElementsByTagName('img');
                if (images.length > 0) {
                    let loadedImages = 0;
                    const totalImages = images.length;
                    const onImageLoad = () => {
                        loadedImages++;
                        if (loadedImages === totalImages) {
                            handlePrint();
                        }
                    };
                    Array.from(images).forEach(img => {
                        if (img.complete) {
                            onImageLoad();
                        } else {
                            img.onload = onImageLoad;
                            img.onerror = onImageLoad;
                        }
                    });
                } else {
                    handlePrint();
                }
            }, 250); // Increased delay for stability
        }
    }, [isIframeLoaded, contentToPrint]);

    return (
        <>
            {children}
            <iframe
                ref={iframeRef}
                onLoad={() => setIframeLoaded(true)}
                style={{ display: 'none' }}
                title="Print Content"
            />
        </>
    );
});

export default PrintProvider;
