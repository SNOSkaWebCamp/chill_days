import type { Question, User } from '../types/forum';


export const mockUser: User = {
  id: 1,
  username: 'Username',
  name: 'Имя',
  status: 'dfdgfejadwmklsfhewkmdfsjabsklsfd',
  bio: 'ываепарпафывмнгоергпркргрноры веанпгшнукцкенгостуафуено уквнгкувнгбкбвюк реогнцуцконгкекупвнгпер Кпролдсонрконгшвнп',
  interests: [
    'ыафыафыаф',
    'ываывпывпывпыв',
    'ываыввыапврногрнл',
    'ываывап',
    'прпоролдорл',
  ],
};

export const mockQuestions: Question[] = [
  {
    id: 1,
    title: 'Заголовок первого вопроса в ленте',
    body: 'Подробное описание вопроса...',
    authorUsername: 'username',
    tags: ['react', 'typescript'],
    answersCount: 3,
    createdAt: '2026-12-03',
  },
  {
    id: 2,
    title: 'Как лучше организовать архитектуру форума?',
    body: 'Разделяем фронт и бэк, делимся опытом.',
    authorUsername: 'dev_student',
    tags: ['архитектура', 'веб'],
    answersCount: 0,
    createdAt: '2026-12-03',
  },
  {
    id: 3,
    title: 'Вопрос без ответа для проверки фильтра',
    body: 'Тестовый текст вопроса.',
    authorUsername: 'alex',
    tags: ['помощь'],
    answersCount: 0,
    createdAt: '2026-12-02',
  },
  {
    id: 4,
    title: 'Ещё одна карточка для заполнения сетки как в макете',
    body: 'Текст карточки.',
    authorUsername: 'maria',
    tags: ['дизайн'],
    answersCount: 5,
    createdAt: '2026-12-01',
  },
];
