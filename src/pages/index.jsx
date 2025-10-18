import Layout from "./Layout.jsx";

import Transform from "./Transform";

import History from "./History";

import Settings from "./Settings";

import Instagram from "./Instagram";

import Home from "./Home";

import Marketing from "./Marketing";

import NFAvulsa from "./NFAvulsa";

import Planos from "./Planos";

import Checkout from "./Checkout";

import Acessorios from "./Acessorios";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Transform: Transform,
    
    History: History,
    
    Settings: Settings,
    
    Instagram: Instagram,
    
    Home: Home,
    
    Marketing: Marketing,
    
    NFAvulsa: NFAvulsa,
    
    Planos: Planos,
    
    Checkout: Checkout,
    
    Acessorios: Acessorios,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Transform />} />
                
                
                <Route path="/Transform" element={<Transform />} />
                
                <Route path="/History" element={<History />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/Instagram" element={<Instagram />} />
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Marketing" element={<Marketing />} />
                
                <Route path="/NFAvulsa" element={<NFAvulsa />} />
                
                <Route path="/Planos" element={<Planos />} />
                
                <Route path="/Checkout" element={<Checkout />} />
                
                <Route path="/Acessorios" element={<Acessorios />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}