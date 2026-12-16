<?php

namespace App\Controller;

use App\Entity\Task;
use Doctrine\ORM\EntityManagerInterface;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/tasks')]
#[OA\Tag(name: 'Task-uri')]
class TaskController extends AbstractController
{
    #[Route('', name: 'api_tasks_list', methods: ['GET'])]
    #[OA\Get(summary: 'Listeaza toate task-urile')]
    public function index(EntityManagerInterface $em): JsonResponse
    {
        $tasks = $em->getRepository(Task::class)->findBy([], ['id' => 'DESC']);

        $data = array_map(fn(Task $task) => $this->serializeTask($task), $tasks);

        return $this->json($data);
    }

    #[Route('', name: 'api_tasks_create', methods: ['POST'])]
    #[OA\Post(summary: 'Adauga un task nou')]
    public function create(Request $request, EntityManagerInterface $em): JsonResponse
    {
        $payload = json_decode($request->getContent(), true);

        if (!is_array($payload) || empty(trim($payload['title'] ?? ''))) {
            return $this->json(
                ['error' => 'Titlul task-ului este obligatoriu.'],
                Response::HTTP_BAD_REQUEST
            );
        }

        $task = new Task();
        $task->setTitle(trim($payload['title']));
        $task->setDescription(isset($payload['description']) ? trim($payload['description']) : null);
        $task->setPriority($payload['priority'] ?? 'Medie');
        $task->setStatus($payload['status'] ?? 'De facut');
        $task->setDueDate(!empty($payload['dueDate']) ? $payload['dueDate'] : null);

        $em->persist($task);
        $em->flush();

        return $this->json($this->serializeTask($task), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_tasks_update', methods: ['PUT'])]
    #[OA\Put(summary: 'Modifica un task existent')]
    public function update(int $id, Request $request, EntityManagerInterface $em): JsonResponse
    {
        $task = $em->getRepository(Task::class)->find($id);

        if (!$task) {
            return $this->json(['error' => 'Task-ul nu a fost gasit.'], Response::HTTP_NOT_FOUND);
        }

        $payload = json_decode($request->getContent(), true);

        if (!is_array($payload) || empty(trim($payload['title'] ?? ''))) {
            return $this->json(
                ['error' => 'Titlul task-ului este obligatoriu.'],
                Response::HTTP_BAD_REQUEST
            );
        }

        $task->setTitle(trim($payload['title']));
        $task->setDescription(isset($payload['description']) ? trim($payload['description']) : null);
        $task->setPriority($payload['priority'] ?? $task->getPriority());
        $task->setStatus($payload['status'] ?? $task->getStatus());
        $task->setDueDate(!empty($payload['dueDate']) ? $payload['dueDate'] : null);

        $em->flush();

        return $this->json($this->serializeTask($task));
    }

    #[Route('/{id}', name: 'api_tasks_delete', methods: ['DELETE'])]
    #[OA\Delete(summary: 'Sterge un task')]
    public function delete(int $id, EntityManagerInterface $em): JsonResponse
    {
        $task = $em->getRepository(Task::class)->find($id);

        if (!$task) {
            return $this->json(['error' => 'Task-ul nu a fost gasit.'], Response::HTTP_NOT_FOUND);
        }

        $em->remove($task);
        $em->flush();

        return $this->json(['message' => 'Task-ul a fost sters cu succes.']);
    }

    private function serializeTask(Task $task): array
    {
        return [
            'id' => $task->getId(),
            'title' => $task->getTitle(),
            'description' => $task->getDescription(),
            'priority' => $task->getPriority(),
            'status' => $task->getStatus(),
            'dueDate' => $task->getDueDate(),
        ];
    }
}