(() => {
 document.body.classList.add('teaching-view');
 document.querySelector('#course-label').textContent = 'SUPPLY CHAIN I · INTERACTIVE PRACTICE';
 document.querySelector('#course-badge').textContent = 'SCM Academy';

 document.querySelector('#language').value = 'en';
 document.querySelector('#language').dispatchEvent(new Event('change'));
 window.SCMApp.navigate('simulations');
 document.querySelector('#sim-module').value = 'safety';
 document.querySelector('#sim-module').dispatchEvent(new Event('change'));
})();
