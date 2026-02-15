import csrf from 'csurf';

// ១. បង្កើតប្រព័ន្ធការពារ CSRF (កំណត់ឱ្យប្រើ Cookie)
export const csrfProtection = csrf({ cookie: true });



/**
 * ២. Middleware សម្រាប់បញ្ជូន CSRF Token ទៅឱ្យ EJS (Frontend)
 * ដើម្បីឱ្យយើងអាចហៅប្រើវាបាននៅគ្រប់ Form តាមរយៈ <%= csrfToken %>
 */


export const handleCsrf = (req, res, next) => {
    res.locals.csrfToken = req.csrfToken();
    next();
};




/**
 * ៣. អ្នកចាំចាប់ Error សម្រាប់ CSRF ជាពិសេស (Global Error Handler)
 * បើមានគេបន្លំ ឬ Token មិនត្រឹមត្រូវ វានឹងចូលមកកន្លែងនេះ
 */
export const handleCsrfError = (err, req, res, next) => {
    // បើ Error នោះមិនមែនជារឿង CSRF ទេ ឱ្យវាទៅកន្លែងផ្សេងចុះ (កុំខ្វល់)
    if (err.code !== 'EBADCSRFTOKEN') return next(err);

    // បើជា Error CSRF (Token ខុស ឬ អស់សុពលភាព)
    // ត្រូវតបទៅវិញថា 403 (ហាមឃាត់) និងប្រាប់មូលហេតុ
    res.status(403).json({
        success: false,
        message: 'Form security token expired or invalid. Please refresh the page.'
        // (ប្រែថា៖ Token សុវត្ថិភាពមិនត្រឹមត្រូវ សូម Refresh ទំព័រឡើងវិញ)
    });

};