import { useMemo } from 'react';
import { PageRenderer } from '@/renderer/PageRenderer';
import { normaliseDocument } from '@/renderer/document';
import { Footer, Nav } from './Layout';

/**
 * The theme's own header and footer (the ones the builder pages use) around a page that is not
 * built in the builder, such as the blog. Whichever of the two the theme has not published is
 * drawn by the core layout instead.
 */
export default function BuilderChrome({ header, footer, children }) {
    const headerDocument = useMemo(() => (header ? normaliseDocument(header) : null), [header]);
    const footerDocument = useMemo(() => (footer ? normaliseDocument(footer) : null), [footer]);

    return (
        <>
            {headerDocument ? <PageRenderer document={headerDocument} mode="static" className="site-chrome" /> : <Nav />}
            <main>{children}</main>
            {footerDocument ? <PageRenderer document={footerDocument} mode="static" className="site-chrome" /> : <Footer />}
        </>
    );
}
