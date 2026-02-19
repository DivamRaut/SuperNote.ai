
export interface Subject {
    name: string;
    description: string;
}

export interface Course {
    name: string;
    semesters: {
        [key: string]: Subject[];
    };
}

const bscItSubjects: Course = {
    name: 'BSc IT',
    semesters: {
        '1': [
            { name: 'Imperative Programming', description: 'Learn the fundamentals of programming with a step-by-step approach.' },
            { name: 'Digital Electronics', description: 'Explore the world of digital circuits, logic gates, and binary systems.' },
            { name: 'Operating Systems', description: 'Understand how computer operating systems manage hardware and software.' },
            { name: 'Discrete Mathematics', description: 'Master the mathematical foundations of computer and information science.' },
            { name: 'Technical Communication Skills', description: 'Improve your ability to communicate technical information effectively.' }
        ],
        '2': [
            { name: 'Object Oriented Programming', description: 'Dive into modern programming paradigms with classes, objects, and inheritance.' },
            { name: 'Microprocessor Architecture', description: 'Discover the internal workings and architecture of microprocessors.' },
            { name: 'Web Programming', description: 'Learn to build dynamic websites and web applications from the ground up.' },
            { name: 'Numerical and Statistical Methods', description: 'Apply numerical and statistical techniques to solve complex problems.' },
            { name: 'Green Computing', description: 'Study environmentally sustainable computing and IT practices.' }
        ],
        '3': [
            { name: 'Python Programming', description: 'Get hands-on experience with the versatile and popular Python language.' },
            { name: 'Data Structures', description: 'Learn to organize and manage data efficiently with various structures.' },
            { name: 'Computer Networks', description: 'Understand the principles of network communication and protocols.' },
            { name: 'Database Management Systems', description: 'Explore how to design, query, and manage databases with SQL.' },
            { name: 'Applied Mathematics', description: 'Apply advanced mathematical concepts to solve complex problems.' }
        ],
        '4': [
            { name: 'Core Java', description: 'Master the fundamentals of Java, one of the world’s most popular languages.' },
            { name: 'Introduction to Embedded Systems', description: 'Learn about the hardware and software components of embedded systems.' },
            { name: 'Computer Oriented Statistical Techniques', description: 'Use statistical methods to analyze and interpret computer-generated data.' },
            { name: 'Software Engineering', description: 'Study the systematic approach to designing, developing, and testing software.' },
            { name: 'Computer Graphics and Animation', description: 'Explore the theory and practice of creating 2D and 3D graphics.' }
        ],
        '5': [
            { name: 'Software Project Management', description: 'Learn the principles of planning, executing, and managing software projects.' },
            { name: 'Internet of Things', description: 'Discover how physical devices are connected to the internet and each other.' },
            { name: 'Advanced Web Programming', description: 'Master advanced techniques for building modern, scalable web applications.' },
            { name: 'Artificial Intelligence', description: 'Dive into the world of AI, machine learning, and intelligent systems.' },
            { name: 'Linux System Administration', description: 'Learn to manage and maintain Linux-based operating systems.' },
            { name: 'Enterprise Java', description: 'Build large-scale, enterprise-level applications using advanced Java technologies.' }
        ],
        '6': [
            { name: 'Software Quality Assurance', description: 'Ensure software quality through systematic testing and validation processes.' },
            { name: 'Security in Computing', description: 'Learn to protect computer systems and networks from security threats.' },
            { name: 'Business Intelligence', description: 'Use data to make informed business decisions and strategic plans.' },
            { name: 'IT Service Management', description: 'Understand the framework for managing and delivering IT services.' },
            { name: 'Principles of Geographic Information Systems', description: 'Explore how to capture, analyze, and present spatial and geographic data.' }
        ],
    }
};

const bscCsSubjects: Course = {
    name: 'BSc CS',
    semesters: {
        '1': [
            { name: 'Computer Organization and Design', description: 'Learn the basic structure and operation of a digital computer.' },
            { name: 'Programming with Python-I', description: 'Begin your programming journey with the fundamentals of Python.' },
            { name: 'Free and Open-Source Software', description: 'Explore the world of FOSS and its impact on the tech industry.' },
            { name: 'Database Systems', description: 'Understand the concepts behind designing and managing databases.' },
            { name: 'Discrete Mathematics', description: 'Cover essential mathematical concepts for computer science.' },
            { name: 'Descriptive Statistics and Introduction to Probability', description: 'Grasp the basics of statistics and the likelihood of events.' },
            { name: 'Soft Skills Development', description: 'Enhance your communication, teamwork, and professional skills.' }
        ],
        '2': [
            { name: 'Programming with C', description: 'Master the powerful and foundational C programming language.' },
            { name: 'Programming with Python-II', description: 'Advance your Python skills with more complex topics and libraries.' },
            { name: 'Linux', description: 'Learn the command line and fundamentals of the Linux operating system.' },
            { name: 'Data Structures', description: 'Study efficient ways to organize and store data for optimal performance.' },
            { name: 'Calculus', description: 'Explore the mathematics of continuous change, vital for many computing fields.' },
            { name: 'Statistical Methods and Testing of Hypothesis', description: 'Apply statistical methods to test hypotheses and analyze data.' },
            { name: 'Green Technologies', description: 'Learn about sustainable and environmentally friendly technologies.' }
        ],
        '3': [
            { name: 'Theory of Computation', description: 'Explore the fundamental capabilities and limits of computation.' },
            { name: 'Core JAVA', description: 'Build a strong foundation in one of the most widely-used programming languages.' },
            { name: 'Operating Systems', description: 'Understand how operating systems manage computer hardware and software.' },
            { name: 'Database Management Systems', description: 'Dive deeper into database design, implementation, and management.' },
            { name: 'Combinatorics and Graph Theory', description: 'Study the mathematics of counting, combinations, and network structures.' },
            { name: 'Physical Computing and IoT Programming', description: 'Create interactive systems that sense and respond to the physical world.' },
            { name: 'Web Programming', description: 'Develop dynamic websites and applications using modern web technologies.' }
        ],
        '4': [
            { name: 'Fundamentals of Algorithms', description: 'Learn to design and analyze efficient algorithms for problem-solving.' },
            { name: 'Advanced JAVA', description: 'Explore advanced Java features like multithreading, networking, and frameworks.' },
            { name: 'Computer Networks', description: 'Understand the architecture, protocols, and layers of computer networks.' },
            { name: 'Software Engineering', description: 'Learn the principles of building robust, scalable, and maintainable software.' },
            { name: 'Linear Algebra using Python', description: 'Apply concepts of linear algebra with Python for data science and more.' },
            { name: 'NET Technologies', description: 'Develop applications on Microsoft\'s powerful .NET framework.' },
            { name: 'Android Developer Fundamentals', description: 'Get started with building native applications for the Android platform.' }
        ],
        '5': [
            { name: 'Artificial Intelligence', description: 'Delve into machine learning, neural networks, and other AI concepts.' },
            { name: 'Linux Server Administration', description: 'Master the skills to configure and manage Linux servers.' },
            { name: 'Software Testing and Quality Assurance', description: 'Learn methodologies for ensuring software is reliable and bug-free.' },
            { name: 'Information and Network Security', description: 'Understand the principles of securing data and communication channels.' },
            { name: 'Architecting of IoT', description: 'Learn to design and build complex Internet of Things systems.' },
            { name: 'Web Services', description: 'Explore the technologies behind API and service-oriented architecture.' },
            { name: 'Game Programming', description: 'Dive into the fundamentals of designing and developing video games.' }
        ],
        '6': [
            { name: 'Wireless Sensor Networks & Mobile Communication', description: 'Study the technology behind mobile and wireless communication systems.' },
            { name: 'Cloud Computing', description: 'Learn about cloud infrastructure, services, and deployment models.' },
            { name: 'Cyber Forensics', description: 'Investigate digital evidence and analyze cybercrime incidents.' },
            { name: 'Information Retrieval', description: 'Explore the science of searching for information in large datasets.' },
            { name: 'Digital Image Processing', description: 'Learn techniques for manipulating and analyzing digital images.' },
            { name: 'Data Science', description: 'Master the tools and techniques for extracting insights from data.' },
            { name: 'Ethical Hacking', description: 'Understand the mindset and methods of hackers to better defend systems.' }
        ],
    }
};

export const allSubjects: Course[] = [bscItSubjects, bscCsSubjects];
