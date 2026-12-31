// What the CV says. Both languages have to say the same.
export const CV = {
  pt: {
    title: 'Daniel Silva, CV',
    role: 'Engenheiro Informático Júnior, IA, dados e backend em Python',
    place: 'Santa Maria da Feira, Aveiro',
    heads: ['Perfil', 'Experiência', 'Projetos', 'Competências', 'Formação'],
    profile: 'Licenciado em Engenharia Informática pelo ISEC, com quatro estágios, o último em IA na Meight, onde trabalhei com pesquisa híbrida e embeddings. Nos meus projetos construí uma aplicação com agentes de IA e um sistema RAG, ambos em Python e FastAPI. Procuro uma função júnior em engenharia de IA, dados ou backend em Python.',
    jobs: [
      { what: 'Engenharia de IA, estágio curricular', where: 'Meight, Aveiro', when: 'Fev a jun 2026', did: [
        'Analisei a pesquisa híbrida existente, em Python, com a equipa de dados, e propus melhorias à recuperação de informação.',
        'Testei e comparei pesquisa por palavras-chave, por embeddings e híbrida, e experimentei melhorias ao texto que gera os embeddings, para resultados mais relevantes.',
        'Criei uma ferramenta interna que simplifica o registo de novos clientes e organiza os seus processos.'] },
      { what: 'Desenvolvimento de software, estágio curricular', where: 'OPTIMA – Equipamentos CNC, Aveiro', when: 'Abr a jun 2023', did: [
        'Desenvolvi de raiz, em Python, o programa que controla uma máquina de modelação 3D por pinos, com o cálculo de cada pino e a interface gráfica.',
        'Liguei o programa em tempo real ao controlador CNC, com leitura de ficheiros NCP e de log, e testei tudo na máquina.'] },
      { what: 'Desenvolvimento web full-stack, Erasmus+', where: 'Internet Web Solutions, Málaga', when: 'Abr a mai 2023', did: [
        'Desenvolvi sozinho a WaterWise, uma aplicação que calcula a pegada hídrica, em PHP e MySQL.'] },
      { what: 'TI e hardware, estágio curricular', where: 'OPTIMA – Equipamentos CNC, Aveiro', when: 'Jun a jul 2022', did: [
        'Calibrei impressoras e scanners 3D, modelei peças em Fusion 360 e dei apoio técnico a clientes.'] },
    ],
    projects: [
      { name: 'IndustrIA', kind: 'projeto pessoal', text: 'Sistema RAG que responde a perguntas sobre manuais de manutenção industrial, com base apenas no que lá está. Medi a qualidade com perguntas anotadas à mão: em 86% das que têm resposta, o excerto certo surge nos cinco primeiros resultados.', tech: 'Python, PostgreSQL, pgvector, Groq, FastAPI.' },
      { name: 'Mise', kind: 'projeto pessoal', text: 'Três agentes de IA criam uma receita com o que há na despensa. O último valida a segurança e as restrições.', tech: 'Python, CrewAI, FastAPI, Pydantic, Groq, React, TypeScript.' },
      { name: 'BI do Porto da Figueira da Foz', kind: 'trabalho de grupo', text: 'Pipeline ETL que junta MySQL e CSV num data mart em floco de neve, e cinco dashboards para acompanhar viagens, carga e receita.', tech: 'Python, SQL Server, Power BI.' },
      { name: 'DermoScan AI', kind: 'trabalho de grupo', text: 'Classifica imagens de lesões da pele em cinco categorias, com 72% de accuracy, por transfer learning.', tech: 'Python, MobileNetV2, Streamlit.' },
      { name: 'Processos da Optima', kind: 'trabalho académico', text: 'Redesenho de dois processos de um fabricante de máquinas, e três aplicações que os suportam.', tech: 'BPMN 2.0, OutSystems.' },
    ],
    skills: [
      ['Linguagens', 'Python, SQL, PL/SQL, Java, TypeScript, PHP, C, C++'],
      ['IA', 'RAG e avaliação de RAG, embeddings, pesquisa híbrida, agentes (CrewAI), machine e deep learning'],
      ['Dados', 'PostgreSQL, pgvector, SQL Server, MySQL, ETL, data marts, Power BI'],
      ['Backend e web', 'FastAPI, APIs REST, React, Streamlit'],
      ['Processos e ferramentas', 'BPMN, UML, OutSystems, requisitos, Git, Linux, noções de Docker'],
      ['Línguas', 'português (nativo) e inglês'],
    ],
    study: [
      { what: 'Licenciatura em Engenharia Informática, ramo de Sistemas de Informação', where: 'Instituto Superior de Engenharia de Coimbra (ISEC)', when: '2023 a 2026' },
      { what: 'Medalha de Excelência, WorldSkills Portugal', where: 'Campeonato nacional, Desenvolvimento de Aplicações Móveis', when: '2023' },
      { what: 'Técnico de Gestão e Programação de Sistemas Informáticos', where: 'Escola Secundária Dr. Serafim Leite, São João da Madeira', when: '2020 a 2023' },
    ],
  },
  en: {
    title: 'Daniel Silva, CV',
    role: 'Junior Computer Engineer, AI, data and Python backend',
    place: 'Santa Maria da Feira, Aveiro, Portugal',
    heads: ['Profile', 'Experience', 'Projects', 'Skills', 'Education'],
    profile: 'Computer Engineering graduate from ISEC with four internships, the latest in AI at Meight, where I worked on hybrid search and embeddings. In my own projects I built an application with AI agents and a RAG system, both in Python and FastAPI. I am looking for a junior role in AI engineering, data or Python backend.',
    jobs: [
      { what: 'AI engineering, curricular internship', where: 'Meight, Aveiro', when: 'Feb to Jun 2026', did: [
        'Analysed the existing hybrid search, in Python, with the data team, and proposed improvements to information retrieval.',
        'Tested and compared keyword, embeddings and hybrid search, and tried improvements to the text behind the embeddings, for more relevant results.',
        'Built an internal tool that simplifies client registration and organises the processes of each client.'] },
      { what: 'Software development, curricular internship', where: 'OPTIMA – Equipamentos CNC, Aveiro', when: 'Apr to Jun 2023', did: [
        'Wrote from scratch, in Python, the program that controls a 3D pin modelling machine, with its graphical interface.',
        'Connected the program in real time to the CNC controller, reading NCP and log files, and tested it on the machine.'] },
      { what: 'Full-stack web development, Erasmus+', where: 'Internet Web Solutions, Málaga', when: 'Apr to May 2023', did: [
        'Developed WaterWise on my own, an application that calculates water footprint, in PHP and MySQL.'] },
      { what: 'IT and hardware, curricular internship', where: 'OPTIMA – Equipamentos CNC, Aveiro', when: 'Jun to Jul 2022', did: [
        'Calibrated 3D printers and scanners, modelled parts in Fusion 360 and gave clients technical support.'] },
    ],
    projects: [
      { name: 'IndustrIA', kind: 'personal project', text: 'RAG system that answers questions about industrial maintenance manuals, using only what they say. I measured its quality with hand-annotated questions: for 86% of those with an answer, the right passage is in the top five results.', tech: 'Python, PostgreSQL, pgvector, Groq, FastAPI.' },
      { name: 'Mise', kind: 'personal project', text: 'Three AI agents create a recipe with what is in the pantry. The last one checks safety and restrictions.', tech: 'Python, CrewAI, FastAPI, Pydantic, Groq, React, TypeScript.' },
      { name: 'Port of Figueira da Foz BI', kind: 'group project', text: 'ETL pipeline that brings MySQL and CSV data into a snowflake data mart, and five dashboards to follow trips, cargo and revenue.', tech: 'Python, SQL Server, Power BI.' },
      { name: 'DermoScan AI', kind: 'group project', text: 'Sorts pictures of skin lesions into five categories, with 72% accuracy, using transfer learning.', tech: 'Python, MobileNetV2, Streamlit.' },
      { name: 'Optima processes', kind: 'academic project', text: 'Redesign of two processes of a machine manufacturer, and three applications that support them.', tech: 'BPMN 2.0, OutSystems.' },
    ],
    skills: [
      ['Programming', 'Python, SQL, PL/SQL, Java, TypeScript, PHP, C, C++'],
      ['AI', 'RAG and RAG evaluation, embeddings, hybrid search, agents (CrewAI), machine and deep learning'],
      ['Data', 'PostgreSQL, pgvector, SQL Server, MySQL, ETL, data marts, Power BI'],
      ['Backend and web', 'FastAPI, REST APIs, React, Streamlit'],
      ['Processes and tools', 'BPMN, UML, OutSystems, requirements, Git, Linux, Docker basics'],
      ['Languages spoken', 'Portuguese (native) and English'],
    ],
    study: [
      { what: 'BSc in Computer Engineering, Information Systems track', where: 'Instituto Superior de Engenharia de Coimbra (ISEC)', when: '2023 to 2026' },
      { what: 'Medal of Excellence, WorldSkills Portugal', where: 'National competition, Mobile Application Development', when: '2023' },
      { what: 'Technical Diploma in IT Systems Management and Programming', where: 'Escola Secundária Dr. Serafim Leite, São João da Madeira', when: '2020 to 2023' },
    ],
  },
}
