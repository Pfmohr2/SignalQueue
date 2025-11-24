import { PrismaClient, UserRole, OrderStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Labs
  const labs = await Promise.all([
    prisma.lab.create({
      data: {
        name: 'Molecular Biology Lab',
        businessUnit: 'Research',
        active: true
      }
    }),
    prisma.lab.create({
      data: {
        name: 'Proteomics Lab',
        businessUnit: 'Research',
        active: true
      }
    }),
    prisma.lab.create({
      data: {
        name: 'Cell Culture Lab',
        businessUnit: 'Development',
        active: true
      }
    })
  ]);

  console.log('✓ Created labs');

  // Create Users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'admin@example.com',
        name: 'Admin User',
        role: UserRole.ADMIN,
        active: true,
        labMemberships: {
          create: labs.map(lab => ({ labId: lab.id }))
        },
        labManagerOf: {
          connect: labs.map(lab => ({ id: lab.id }))
        }
      }
    }),
    prisma.user.create({
      data: {
        email: 'manager@example.com',
        name: 'Lab Manager',
        role: UserRole.LAB_MANAGER,
        active: true,
        labMemberships: {
          create: [{ labId: labs[0].id }]
        },
        labManagerOf: {
          connect: [{ id: labs[0].id }]
        }
      }
    }),
    prisma.user.create({
      data: {
        email: 'governance@example.com',
        name: 'Governance User',
        role: UserRole.LAB_GOVERNANCE,
        active: true,
        labMemberships: {
          create: labs.map(lab => ({ labId: lab.id }))
        }
      }
    }),
    prisma.user.create({
      data: {
        email: 'user@example.com',
        name: 'Regular User',
        role: UserRole.USER,
        active: true,
        labMemberships: {
          create: [{ labId: labs[0].id }, { labId: labs[1].id }]
        }
      }
    })
  ]);

  console.log('✓ Created users');

  // Create Projects
  const projects = await Promise.all([
    prisma.project.create({
      data: {
        name: 'Cancer Research Initiative',
        description: 'Multi-year cancer research project',
        active: true
      }
    }),
    prisma.project.create({
      data: {
        name: 'Drug Discovery Program',
        description: 'Novel drug compound discovery',
        active: true
      }
    }),
    prisma.project.create({
      data: {
        name: 'Biomarker Validation',
        description: 'Clinical biomarker validation studies',
        active: true
      }
    })
  ]);

  console.log('✓ Created projects');

  // Create Study Types
  const studyTypes = await Promise.all([
    prisma.studyType.create({ data: { name: 'Exploratory', active: true } }),
    prisma.studyType.create({ data: { name: 'Confirmatory', active: true } }),
    prisma.studyType.create({ data: { name: 'Validation', active: true } })
  ]);

  console.log('✓ Created study types');

  // Create Task Types for each lab
  const taskTypes = await Promise.all([
    // Molecular Biology Lab tasks
    prisma.taskType.create({
      data: { name: 'DNA Extraction', labId: labs[0].id, active: true }
    }),
    prisma.taskType.create({
      data: { name: 'PCR Amplification', labId: labs[0].id, active: true }
    }),
    prisma.taskType.create({
      data: { name: 'Sequencing', labId: labs[0].id, active: true }
    }),
    // Proteomics Lab tasks
    prisma.taskType.create({
      data: { name: 'Protein Extraction', labId: labs[1].id, active: true }
    }),
    prisma.taskType.create({
      data: { name: 'Mass Spectrometry', labId: labs[1].id, active: true }
    }),
    prisma.taskType.create({
      data: { name: 'Western Blot', labId: labs[1].id, active: true }
    }),
    // Cell Culture Lab tasks
    prisma.taskType.create({
      data: { name: 'Cell Passaging', labId: labs[2].id, active: true }
    }),
    prisma.taskType.create({
      data: { name: 'Transfection', labId: labs[2].id, active: true }
    }),
    prisma.taskType.create({
      data: { name: 'Viability Assay', labId: labs[2].id, active: true }
    })
  ]);

  console.log('✓ Created task types');

  // Create Service Offerings
  const services = await Promise.all([
    prisma.serviceOffering.create({
      data: {
        name: 'Gene Expression Analysis',
        description: 'Complete gene expression profiling service',
        labId: labs[0].id,
        availableInRequestEntry: true,
        active: true,
        customFields: {
          create: [
            {
              label: 'Sample Type',
              fieldType: 'DROPDOWN',
              required: true,
              displayOrder: 0,
              options: {
                create: [
                  { value: 'RNA', displayOrder: 0 },
                  { value: 'DNA', displayOrder: 1 },
                  { value: 'Tissue', displayOrder: 2 }
                ]
              }
            },
            {
              label: 'Number of Samples',
              fieldType: 'NUMBER',
              required: true,
              displayOrder: 1
            },
            {
              label: 'Delivery Date',
              fieldType: 'DATE',
              required: false,
              displayOrder: 2
            }
          ]
        },
        requiredTasks: {
          create: [
            { taskTypeId: taskTypes[0].id, required: true, displayOrder: 0 },
            { taskTypeId: taskTypes[1].id, required: true, displayOrder: 1 },
            { taskTypeId: taskTypes[2].id, required: false, displayOrder: 2 }
          ]
        }
      }
    }),
    prisma.serviceOffering.create({
      data: {
        name: 'Proteomics Analysis',
        description: 'Comprehensive protein analysis',
        labId: labs[1].id,
        availableInRequestEntry: true,
        active: true,
        customFields: {
          create: [
            {
              label: 'Analysis Type',
              fieldType: 'DROPDOWN',
              required: true,
              displayOrder: 0,
              options: {
                create: [
                  { value: 'Quantitative', displayOrder: 0 },
                  { value: 'Qualitative', displayOrder: 1 },
                  { value: 'Both', displayOrder: 2 }
                ]
              }
            },
            {
              label: 'Sample Count',
              fieldType: 'NUMBER',
              required: true,
              displayOrder: 1
            }
          ]
        },
        requiredTasks: {
          create: [
            { taskTypeId: taskTypes[3].id, required: true, displayOrder: 0 },
            { taskTypeId: taskTypes[4].id, required: true, displayOrder: 1 }
          ]
        }
      }
    }),
    prisma.serviceOffering.create({
      data: {
        name: 'Cell Line Development',
        description: 'Custom cell line generation and characterization',
        labId: labs[2].id,
        availableInRequestEntry: true,
        active: true,
        customFields: {
          create: [
            {
              label: 'Cell Line Type',
              fieldType: 'TEXT',
              required: true,
              displayOrder: 0
            },
            {
              label: 'Modifications Required',
              fieldType: 'TEXT',
              required: false,
              displayOrder: 1
            }
          ]
        },
        requiredTasks: {
          create: [
            { taskTypeId: taskTypes[6].id, required: true, displayOrder: 0 },
            { taskTypeId: taskTypes[7].id, required: true, displayOrder: 1 },
            { taskTypeId: taskTypes[8].id, required: false, displayOrder: 2 }
          ]
        }
      }
    })
  ]);

  console.log('✓ Created service offerings');

  // Create Sample Orders
  let orderCounter = 1;

  for (let i = 0; i < 5; i++) {
    const service = services[i % services.length];
    const user = users[3]; // Regular user
    const orderNumber = `ORD-${String(orderCounter++).padStart(6, '0')}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        serviceId: service.id,
        createdById: user.id,
        projectId: projects[i % projects.length].id,
        studyTypeId: studyTypes[i % studyTypes.length].id,
        status: [
          OrderStatus.WAITING_FOR_SAMPLES,
          OrderStatus.SAMPLES_RECEIVED,
          OrderStatus.IN_PROGRESS,
          OrderStatus.AWAITING_FURTHER_INSTRUCTIONS,
          OrderStatus.COMPLETED
        ][i % 5],
        assignedToId: i % 2 === 0 ? users[1].id : undefined
      }
    });

    // Add tasks to order
    const serviceWithTasks = await prisma.serviceOffering.findUnique({
      where: { id: service.id },
      include: { requiredTasks: true }
    });

    for (const task of serviceWithTasks!.requiredTasks) {
      await prisma.task.create({
        data: {
          orderId: order.id,
          taskTypeId: task.taskTypeId,
          displayOrder: task.displayOrder,
          required: task.required,
          status: order.status === OrderStatus.COMPLETED ? 'COMPLETED' : 'PENDING',
          assignedToId: i % 2 === 0 ? users[1].id : undefined
        }
      });
    }

    // Add a comment
    await prisma.comment.create({
      data: {
        orderId: order.id,
        userId: user.id,
        content: 'Please process this request at your earliest convenience.'
      }
    });

    // Subscribe the creator
    await prisma.orderSubscription.create({
      data: {
        orderId: order.id,
        userId: user.id
      }
    });

    // Add audit log
    await prisma.auditLog.create({
      data: {
        orderId: order.id,
        userId: user.id,
        action: 'CREATE',
        entity: 'Order',
        entityId: order.id,
        details: `Order ${orderNumber} created`
      }
    });

    // Add notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        orderId: order.id,
        type: 'ORDER_CREATED',
        title: 'Order Created',
        message: `Order ${orderNumber} has been created`,
        read: i > 2
      }
    });
  }

  console.log('✓ Created sample orders');
  console.log('✅ Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
