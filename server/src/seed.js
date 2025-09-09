export function seed(db){
  // Categorías
  db.categories = [
    { id: 'ficcion', name: 'Ficción' },
    { id: 'no-ficcion', name: 'No Ficción' },
    { id: 'fantasia', name: 'Fantasía' },
    { id: 'misterio', name: 'Misterio' },
    { id: 'tecnologia', name: 'Tecnología' },
    { id: 'negocios', name: 'Negocios' },
    { id: 'infantil', name: 'Infantil' },
    { id: 'autoayuda', name: 'Autoayuda' },
  ];
  // Libros (con imágenes por categoría)
  db.books = [
    { id: 'b1', title: 'La Odisea Moderna', author: 'A. Hernández', price: 5499, category: 'ficcion', image: 'https://picsum.photos/seed/b1/300/400' },
    { id: 'b2', title: 'El Arte de Aprender', author: 'J. Pérez', price: 6899, category: 'autoayuda', image: 'https://picsum.photos/seed/b2/300/400' },
    { id: 'b3', title: 'Código Limpio', author: 'R. Martin', price: 10499, category: 'tecnologia', image: 'https://picsum.photos/seed/b3/300/400' },
    { id: 'b4', title: 'Data para Todos', author: 'M. Gómez', price: 9599, category: 'tecnologia', image: 'https://picsum.photos/seed/b4/300/400' },
    { id: 'b5', title: 'El Dragón de Plata', author: 'L. Silva', price: 7999, category: 'fantasia', image: 'https://picsum.photos/seed/b5/300/400' },
    { id: 'b6', title: 'Crimen en la Niebla', author: 'S. Ortega', price: 7299, category: 'misterio', image: 'https://picsum.photos/seed/b6/300/400' },
    { id: 'b7', title: 'Hábitos Atómicos', author: 'J. Clear', price: 8999, category: 'autoayuda', image: 'https://picsum.photos/seed/b7/300/400' },
    { id: 'b8', title: 'Pequeños Grandes Líderes', author: 'C. Rivas', price: 6999, category: 'negocios', image: 'https://picsum.photos/seed/b8/300/400' },
    { id: 'b9', title: 'El Universo en Casa', author: 'N. Fernández', price: 6499, category: 'no-ficcion', image: 'https://picsum.photos/seed/b9/300/400' },
    { id: 'b10', title: 'Aventuras en el Bosque', author: 'V. Díaz', price: 4599, category: 'infantil', image: 'https://picsum.photos/seed/b10/300/400' },
    { id: 'b11', title: 'Patrones de Diseño', author: 'E. Gamma', price: 11499, category: 'tecnologia', image: 'https://picsum.photos/seed/b11/300/400' },
    { id: 'b12', title: 'Negociación Efectiva', author: 'K. Morales', price: 8299, category: 'negocios', image: 'https://picsum.photos/seed/b12/300/400' },
    { id: 'b13', title: 'El Misterio del Faro', author: 'F. López', price: 6199, category: 'misterio', image: 'https://picsum.photos/seed/b13/300/400' },
    { id: 'b14', title: 'Crónicas de Norelia', author: 'T. Valdez', price: 9999, category: 'fantasia', image: 'https://picsum.photos/seed/b14/300/400' },
    { id: 'b15', title: 'Historias Reales Increíbles', author: 'R. Torres', price: 5599, category: 'no-ficcion', image: 'https://picsum.photos/seed/b15/300/400' },
    { id: 'b16', title: 'Productividad Máxima', author: 'P. Alonso', price: 7699, category: 'autoayuda', image: 'https://picsum.photos/seed/b16/300/400' },
    { id: 'b17', title: 'Marketing Esencial', author: 'L. Romero', price: 7799, category: 'negocios', image: 'https://picsum.photos/seed/b17/300/400' },
    { id: 'b18', title: 'La Máquina del Tiempo', author: 'H. Wells', price: 6599, category: 'ficcion', image: 'https://picsum.photos/seed/b18/300/400' },
    { id: 'b19', title: 'Microservicios Prácticos', author: 'A. Ruiz', price: 11999, category: 'tecnologia', image: 'https://picsum.photos/seed/b19/300/400' },
    { id: 'b20', title: 'Cuentos antes de Dormir', author: 'P. Suárez', price: 3999, category: 'infantil', image: 'https://picsum.photos/seed/b20/300/400' },
  ];
}
