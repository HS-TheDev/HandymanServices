const icons = {
  'carpentry.png': require('./images/carpenter.png'),
  'plumbing.png': require('./images/plumbing.png'),
  'electrical.png': require('./images/electrical.png'),
  'painting.png': require('./images/painting.png'),
  'cleaning.png': require('./images/cleaning.png'),
  'default.png': require('./images/default-service.jpg'),
};

export default function getServiceIcon(fileName) {
  return icons[fileName?.toLowerCase()] || icons['default-service.jpg'];
}
